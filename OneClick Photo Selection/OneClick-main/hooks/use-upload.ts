import { useState, useCallback } from "react"
import { useSupabase } from "@/providers/supabase-provider"
import { useSession } from "@/providers/session-provider"
import * as tus from "tus-js-client"
import { toast } from "@/hooks/use-toast"
import { processConcurrently } from "@/utils/concurrency"

const BUCKET_NAME = "media"
const CHUNK_SIZE = 6 * 1024 * 1024 // 6MB chunks as required by Supabase
const MAX_CONCURRENT_UPLOADS = 10 // Limit concurrent uploads to 10

interface UploadedFile {
  filename: string
  storagePath: string
  bucketName: string
  objectId: string
  createdAt: Date
}

/**
 * Hook for uploading files to Supabase Storage using TUS protocol
 * Provides resumable uploads with progress tracking
 */
export default function useUpload() {
  const supabase = useSupabase()
  const { session } = useSession()
  const [isUploading, setIsUploading] = useState(false)
  const [fileProgressMap, setFileProgressMap] = useState<Map<string, number>>(
    new Map()
  )
  const [fileTotalBytesMap, setFileTotalBytesMap] = useState<
    Map<string, number>
  >(new Map())

  /**
   * Creates a TUS upload instance for a single file
   */
  const createTusUpload = useCallback(
    (file: File) => {
      if (!session?.access_token) {
        throw new Error("No access token available")
      }

      const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
      if (!supabaseUrl) {
        throw new Error("Supabase URL not configured")
      }

      return new Promise<UploadedFile | null>((resolve) => {
        // Sanitize filename and create path
        const sanitizedFilename = file.name
          .replace(/\s+/g, "_")
          .replace(/[^a-zA-Z0-9._-]/g, "")
          .toLowerCase()
        const timestamp = Date.now()
        const uniqueFilename = `${timestamp}_${sanitizedFilename}`
        const filePath = `${session.user.id}/${uniqueFilename}`

        const upload = new tus.Upload(file, {
          endpoint: `${supabaseUrl}/storage/v1/upload/resumable`,
          retryDelays: [0, 3000, 5000, 10000, 20000],
          headers: {
            authorization: `Bearer ${session.access_token}`,
            "x-upsert": "true",
          },
          uploadDataDuringCreation: true,
          removeFingerprintOnSuccess: true,
          metadata: {
            bucketName: BUCKET_NAME,
            objectName: filePath,
            contentType: file.type,
            cacheControl: "3600",
          },
          chunkSize: CHUNK_SIZE,
          onError: (error) => {
            console.error("Upload failed:", error)
            toast({
              title: "Upload Failed",
              description: `Failed to upload ${file.name}`,
              variant: "destructive",
            })
            resolve(null)
          },
          onProgress: (bytesSent, bytesTotal) => {
            setFileProgressMap((prevMap) =>
              new Map(prevMap).set(filePath, bytesSent)
            )
            setFileTotalBytesMap((prevMap) =>
              new Map(prevMap).set(filePath, bytesTotal)
            )
          },
          onSuccess: async () => {
            const { data, error } = await supabase.storage
              .from(BUCKET_NAME)
              .info(filePath)
            if (error) {
              throw error
            }
            resolve({
              filename: file.name,
              storagePath: filePath,
              bucketName: BUCKET_NAME,
              objectId: data.id,
              createdAt: new Date(file.lastModified),
            })
          },
        })
        // Check for previous uploads
        upload.findPreviousUploads().then((previousUploads) => {
          if (previousUploads.length) {
            upload.resumeFromPreviousUpload(previousUploads[0])
          }
          upload.start()
        })
      })
    },
    [session, supabase]
  )

  /**
   * Uploads multiple files using TUS protocol with concurrency limit
   */
  const upload = useCallback(
    async (files: File[]) => {
      try {
        if (isUploading) {
          throw new Error("Upload already in progress")
        }

        if (!files.length) {
          throw new Error("No files provided for upload")
        }
        const userId = session?.user?.id
        if (!userId) {
          throw new Error("User not authenticated")
        }

        setIsUploading(true)

        // Process files with optimized concurrency using the utility function
        const uploadResults = await processConcurrently(
          files,
          createTusUpload,
          MAX_CONCURRENT_UPLOADS
        )

        const successfulUploads = uploadResults.filter(
          (result) => result !== null
        ) as UploadedFile[]

        console.log("successfulUploads", successfulUploads)
        return successfulUploads
      } catch (error) {
        console.error("Error in upload process:", error)
        return []
      } finally {
        setIsUploading(false)
      }
    },
    [session, isUploading, createTusUpload]
  )

  const totalBytesUploaded = Array.from(fileProgressMap.values()).reduce(
    (acc, val) => acc + val,
    0
  )
  const totalBytesToUpload = Array.from(fileTotalBytesMap.values()).reduce(
    (acc, val) => acc + val,
    0
  )
  const progress = Number(
    ((totalBytesUploaded / totalBytesToUpload) * 100).toFixed(2)
  )
  return {
    upload,
    isUploading,
    progress,
  }
}
