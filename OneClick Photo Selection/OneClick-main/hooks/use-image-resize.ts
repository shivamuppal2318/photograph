import { getExifDate } from "@/lib/utils"
import { processConcurrently } from "@/utils/concurrency"
import { useState, useCallback } from "react"

interface UseImageResizeOptions {
  maxWidth?: number
  maxHeight?: number
}

interface UseImageResizeReturn {
  resizeImages: (files: File | File[]) => Promise<File[]>
  isResizing: boolean
  progress: number
}

/**
 * Hook for resizing images while maintaining aspect ratio
 *
 * @param options Configuration options for image resizing
 * @returns Object containing resize function and state
 */
export default function useImageResize(
  options: UseImageResizeOptions = {}
): UseImageResizeReturn {
  const { maxWidth = 500, maxHeight = 500 } = options

  const [isResizing, setIsResizing] = useState(false)
  const [processedFiles, setProcessedFiles] = useState(0)
  const [totalFiles, setTotalFiles] = useState(0)

  const resizeImage = useCallback(
    async (file: File) => {
      try {
        // Resize the image
        return await new Promise<File>((resolve, reject) => {
          try {
            const img = new Image()
            img.src = URL.createObjectURL(file)

            img.onload = () => {
              try {
                const canvas = document.createElement("canvas")
                let width = img.width
                let height = img.height

                // Calculate new dimensions while maintaining aspect ratio
                if (width > height) {
                  if (width > maxWidth) {
                    height = Math.round(height * (maxWidth / width))
                    width = maxWidth
                  }
                } else {
                  if (height > maxHeight) {
                    width = Math.round(width * (maxHeight / height))
                    height = maxHeight
                  }
                }

                canvas.width = width
                canvas.height = height

                const ctx = canvas.getContext("2d")
                if (!ctx) {
                  URL.revokeObjectURL(img.src)
                  reject(new Error("Could not get canvas context"))
                  return
                }

                ctx.drawImage(img, 0, 0, width, height)

                // Convert canvas to blob
                canvas.toBlob(async (blob) => {
                  // Clean up object URL
                  URL.revokeObjectURL(img.src)

                  if (!blob) {
                    reject(new Error("Canvas to Blob conversion failed"))
                    return
                  }

                  // Create a new File object
                  const resizedFile = new File([blob], file.name, {
                    type: file.type,
                    lastModified: (await getExifDate(file)).getTime(),
                  })
                  console.log("resizedFile")
                  setProcessedFiles((prev) => prev + 1)
                  resolve(resizedFile)
                }, file.type)
              } catch (innerError) {
                URL.revokeObjectURL(img.src)
                reject(innerError)
              }
            }

            img.onerror = () => {
              URL.revokeObjectURL(img.src)
              reject(new Error("Error loading image"))
            }
          } catch (outerError) {
            reject(outerError)
          }
        })
      } catch (error) {
        console.error(`Error resizing image ${file.name}:`, error)
        // Return the original file if resizing fails
        return file
      }
    },
    [maxWidth, maxHeight]
  )

  /**
   * Resizes one or more image files to specified dimensions while maintaining aspect ratio
   *
   * @param files Single file or array of image files to resize
   * @returns Promise that resolves to an array of resized files
   */
  const resizeImages = useCallback(
    async (files: File | File[]): Promise<File[]> => {
      try {
        setIsResizing(true)
        setProcessedFiles(0)
        setTotalFiles(Array.isArray(files) ? files.length : 1)

        // Convert single file to array if needed
        const fileArray = Array.isArray(files) ? files : [files]

        if (fileArray.length === 0) {
          return []
        }
        const resizedFiles = await processConcurrently(
          fileArray,
          resizeImage,
          5
        )

        return resizedFiles
      } finally {
        setIsResizing(false)
      }
    },
    [resizeImage]
  )

  const progress = Math.round((processedFiles / totalFiles) * 100)
  return {
    resizeImages,
    isResizing,
    progress,
  }
}
