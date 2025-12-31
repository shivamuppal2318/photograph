"use client"

import { useState, useCallback } from "react"
import JSZip from "jszip"
import { useToast } from "./use-toast"

interface FileSource {
  url: string
  filename: string
}

interface DownloadOptions {
  /**
   * Optional output filename for the downloaded file
   * If not provided, will use the source filename or 'download' for zip files
   */
  filename?: string
  /**
   * Callback when download completes
   */
  onComplete?: () => void
  /**
   * Callback when download fails
   */
  onError?: (error: Error) => void
}

/**
 * Hook for downloading single files or multiple files as a zip
 */
export function useDownload() {
  const [isDownloading, setIsDownloading] = useState(false)
  const { toast } = useToast()

  /**
   * Download a single file
   */
  const downloadFile = useCallback(
    async (source: FileSource, options?: DownloadOptions) => {
      const { url } = source

      // Use output filename from options, or source filename, or extract from URL
      const filename =
        options?.filename ||
        source.filename ||
        url.split("/").pop() ||
        "download"

      // Fetch the file
      const response = await fetch(url)
      if (!response.ok) {
        throw new Error(`Failed to download: ${response.statusText}`)
      }

      // Create a reader
      const reader = response.body?.getReader()
      if (!reader) {
        throw new Error("Cannot read response body")
      }

      let receivedLength = 0
      const chunks: Uint8Array[] = []

      // Process the data
      while (true) {
        const { done, value } = await reader.read()

        if (done) {
          break
        }

        chunks.push(value)
        receivedLength += value.length
      }

      // Concatenate chunks
      const allChunks = new Uint8Array(receivedLength)
      let position = 0
      for (const chunk of chunks) {
        allChunks.set(chunk, position)
        position += chunk.length
      }

      // Create blob and download
      const blob = new Blob([allChunks])
      const blobUrl = URL.createObjectURL(blob)

      const link = document.createElement("a")
      link.href = blobUrl
      link.download = filename
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      URL.revokeObjectURL(blobUrl)
    },
    []
  )

  /**
   * Download multiple files as a zip
   */
  const downloadMultiple = useCallback(
    async (sources: FileSource[], options?: DownloadOptions) => {
      const zipFilename = options?.filename || "download.zip"

      const zip = new JSZip()

      // Process each file
      for (const { url, filename } of sources) {
        try {
          // Fetch the file
          const response = await fetch(url)
          if (!response.ok) {
            console.error(
              `Failed to download ${filename}: ${response.statusText}`
            )
            continue // Skip this file but continue with others
          }

          // Get file as array buffer
          const fileData = await response.arrayBuffer()

          // Add to zip
          zip.file(filename, fileData)
        } catch (error) {
          console.error(`Error processing ${filename}:`, error)
          // Continue with other files
        }
      }

      // Generate zip
      const zipBlob = await zip.generateAsync({
        type: "blob",
        compression: "DEFLATE",
        compressionOptions: { level: 6 },
      })

      // Download the zip file
      const blobUrl = URL.createObjectURL(zipBlob)
      const link = document.createElement("a")
      link.href = blobUrl
      link.download = zipFilename
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      URL.revokeObjectURL(blobUrl)
    },
    []
  )

  /**
   * Download a single source or multiple sources
   * If a single source object is provided, downloads a single file
   * If an array of source objects is provided, downloads all files as a zip
   */
  const download = useCallback(
    async (source: FileSource | FileSource[], options?: DownloadOptions) => {
      try {
        setIsDownloading(true)
        if (Array.isArray(source)) {
          if (source.length === 0) {
            throw new Error("No files to download")
          }
          await downloadMultiple(source, options)
        } else {
          await downloadFile(source, options)
        }
      } catch (error) {
        console.error("Download error:", error)

        toast({
          variant: "destructive",
          title: "Download failed",
          description: error instanceof Error ? error.message : "",
        })
      } finally {
        setIsDownloading(false)
      }
      options?.onComplete?.()
    },
    [downloadFile, downloadMultiple, toast]
  )

  return {
    download,
    isDownloading,
  }
}

export default useDownload
