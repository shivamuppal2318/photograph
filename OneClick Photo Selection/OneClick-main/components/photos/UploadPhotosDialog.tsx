"use client"

import { useState, useCallback } from "react"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Loader2 } from "lucide-react"
import { uploadPhotos } from "@/lib/supabase/actions/photoActions"
import { fetchFolderData } from "@/lib/supabase/actions/folderActions"
import { fetchAlbumById } from "@/lib/supabase/actions/albumActions"
import useMutation from "@/hooks/useMutation"
import useUpload from "@/hooks/use-upload"
import useImageResize from "@/hooks/use-image-resize"
import { Progress } from "@/components/ui/progress"
import { toast } from "@/hooks/use-toast"
import { useQuery } from "@tanstack/react-query"
import { AlertCircle } from "lucide-react"
import { Alert, AlertDescription } from "@/components/ui/alert"

export interface UploadPhotosDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  folderId: string
  onSuccess?: () => void
}

export function UploadPhotosDialog({
  open,
  onOpenChange,
  folderId,
  onSuccess,
}: UploadPhotosDialogProps) {
  const [selectedFiles, setSelectedFiles] = useState<FileList | null>(null)
  const {
    upload,
    isUploading: isUploadHookBusy,
    progress: uploadProgress,
  } = useUpload()
  const {
    resizeImages,
    isResizing,
    progress: resizeProgress,
  } = useImageResize({
    maxWidth: 500,
    maxHeight: 500,
  })
  const uploadPhotosMutation = useMutation(uploadPhotos)
  const uploadMutationPending =
    uploadPhotosMutation.isPending || isUploadHookBusy

  const { data: folderResponse, isLoading: isFolderLoading } = useQuery({
    queryKey: ["folder", folderId],
    queryFn: () => fetchFolderData(folderId),
    enabled: open,
  })

  const folder = folderResponse?.data
  const albumId = folder?.albumId

  const { data: albumResponse, isLoading: isAlbumLoading } = useQuery({
    queryKey: ["album", albumId],
    queryFn: () => fetchAlbumById(albumId || ""),
    enabled: !!albumId && open,
  })
  const album = albumResponse?.data

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) =>
    setSelectedFiles(e.target.files)

  const handleUpload = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault()
      if (!selectedFiles) return

      try {
        const photos = Array.from(selectedFiles)

        // Validate that all files are images
        const invalidFiles = photos.filter(
          (file) => !file.type.startsWith("image/")
        )
        if (invalidFiles.length > 0) {
          toast({
            title: "Invalid files",
            description: "Please upload image files only.",
            variant: "destructive",
          })
          return
        }

        const resizedPhotos = await resizeImages(photos)

        const uploadedPhotos = await upload(resizedPhotos)
        if (uploadedPhotos.length === 0) {
          toast({
            title: "Error",
            description: "Failed to upload photos",
            variant: "destructive",
          })
          return
        }
        uploadPhotosMutation.mutate(
          {
            photos: uploadedPhotos,
            folderId,
          },
          {
            onSuccess: () => {
              onOpenChange(false)
              setSelectedFiles(null)
              if (onSuccess) {
                onSuccess()
              }
            },
          }
        )
      } catch (error) {
        console.error("Error during upload:", error)
      }
    },
    [
      selectedFiles,
      resizeImages,
      upload,
      uploadPhotosMutation,
      folderId,
      onOpenChange,
      onSuccess,
    ]
  )

  const isUploading = isResizing || isUploadHookBusy || uploadMutationPending
  const isLoading = isFolderLoading || isAlbumLoading

  const photosCount = album?.photosCount || 0
  const maxPhotosPerAlbum = album?.maxPhotos || 0

  const selectedPhotosCount = selectedFiles?.length || 0
  const totalAfterUpload = photosCount + selectedPhotosCount
  const wouldExceedLimit =
    maxPhotosPerAlbum > 0 && totalAfterUpload > maxPhotosPerAlbum
  const remainingAllowed = Math.max(0, maxPhotosPerAlbum - photosCount)

  const uploadDisabled =
    !selectedFiles || isUploading || wouldExceedLimit || isLoading

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Upload Photos</DialogTitle>
        </DialogHeader>
        {isUploading ? (
          <div className="mt-4 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">
                {isResizing ? "Processing Images" : "Uploading Files"}
              </span>
              <span className="text-sm">
                {isResizing ? resizeProgress : uploadProgress}%
              </span>
            </div>
            <Progress value={isResizing ? resizeProgress : uploadProgress} />
          </div>
        ) : (
          <form onSubmit={handleUpload} className="space-y-4">
            <Input
              id="photo-upload"
              type="file"
              multiple
              onChange={handleFileChange}
              disabled={isLoading}
              accept="image/*"
            />

            {wouldExceedLimit && selectedFiles && (
              <Alert variant="destructive">
                <AlertCircle className="h-4 w-4" />
                <AlertDescription className="flex flex-col gap-1">
                  <span>
                    Your plan allows a maximum of {maxPhotosPerAlbum} photos per
                    album.
                  </span>
                  <span>
                    You can upload {remainingAllowed} more{" "}
                    {remainingAllowed === 1 ? "photo" : "photos"}
                  </span>
                  <span className="text-xs text-muted-foreground">
                    To add more photos, consider removing some existing photos
                    or upgrading your plan.
                  </span>
                </AlertDescription>
              </Alert>
            )}

            <DialogFooter className="">
              <Button type="submit" disabled={uploadDisabled}>
                {isUploading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin mr-2" />
                    {isResizing ? "Processing..." : "Uploading..."}
                  </>
                ) : (
                  "Upload"
                )}
              </Button>
            </DialogFooter>
          </form>
        )}
      </DialogContent>
    </Dialog>
  )
}
