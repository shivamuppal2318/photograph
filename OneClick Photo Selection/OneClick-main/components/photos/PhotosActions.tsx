"use client"

import { useState, useCallback, useMemo } from "react"
import { Button } from "@/components/ui/button"
import { Switch } from "@/components/ui/switch"
import { Label } from "@/components/ui/label"
import {
  Upload,
  Trash2,
  Loader2,
  Download,
  MinusCircle,
  PlusCircle,
} from "lucide-react"
import { useQuery, useQueryClient } from "@tanstack/react-query"
import { useSession } from "@/providers/session-provider"
import { FolderSettings } from "@/app/types/folders"
import {
  fetchPhotos,
  addPhotosForPrint,
  removePhotosFromPrint,
} from "@/lib/supabase/actions/photoActions"
import { fetchFolderData } from "@/lib/supabase/actions/folderActions"
import { fetchAlbumById } from "@/lib/supabase/actions/albumActions"
import useMutation from "@/hooks/useMutation"
import { UploadPhotosDialog } from "@/components/photos/UploadPhotosDialog"
import { DeletePhotosDialog } from "@/components/photos/DeletePhotosDialog"
import useDownload from "@/hooks/use-download"
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip"

interface PhotosActionsProps {
  folderId: string
}

export function PhotosActions({ folderId }: PhotosActionsProps) {
  // State hooks
  const [isUploadDialogOpen, setIsUploadDialogOpen] = useState(false)
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false)

  // Other hooks
  const queryClient = useQueryClient()
  const { session, isLoading: sessionLoading } = useSession()
  const { download, isDownloading } = useDownload()

  const { data: folderResponse, isLoading: folderLoading } = useQuery({
    queryKey: ["folder", folderId],
    queryFn: () => fetchFolderData(folderId),
  })
  const folder = folderResponse?.data
  const { data: albumResponse, isLoading: albumLoading } = useQuery({
    queryKey: ["album", folder?.albumId],
    queryFn: () => fetchAlbumById(folder?.albumId || ""),
    enabled: !!folder?.albumId,
  })
  const album = albumResponse?.data

  const { data: settings = { showSelectedOnly: false } } =
    useQuery<FolderSettings>({
      queryKey: ["folder", folderId, "settings"],
      queryFn: () => ({ showSelectedOnly: false }),
      initialData: { showSelectedOnly: false },
    })

  const { data: photosResponse } = useQuery({
    queryKey: ["folder", folderId, "photos"],
    queryFn: () => fetchPhotos({ folderId }),
  })

  const photos = useMemo(() => photosResponse?.data ?? [], [photosResponse])

  // Mutations
  const addToPrintMutation = useMutation(addPhotosForPrint)
  const removeFromPrintMutation = useMutation(removePhotosFromPrint)

  const selectedPhotoIds = photos
    .filter((photo) => photo.localSelected)
    .map((photo) => photo.id)
  const hasSelectedPhotos = selectedPhotoIds.length > 0
  const hasSelectedForPrint = photos.some(
    (photo) => photo.localSelected && photo.selected === true
  )
  const hasSelectedNotForPrint = photos.some(
    (photo) => photo.localSelected && photo.selected !== true
  )

  // Event handlers
  const handleShowSelectedOnlyChange = useCallback(
    (value: boolean) => {
      queryClient.setQueryData<FolderSettings>(
        ["folder", folderId, "settings"],
        { showSelectedOnly: value }
      )
    },
    [queryClient, folderId]
  )

  const refreshData = useCallback(async () => {
    await queryClient.invalidateQueries({
      queryKey: ["folder", folderId, "photos"],
    })
    await queryClient.invalidateQueries({ queryKey: ["folder", folderId] })
  }, [queryClient, folderId])

  const handleAddToPrint = () => {
    addToPrintMutation.mutate(
      {
        photoIds: selectedPhotoIds,
      },
      {
        onSuccess: async () => {
          await refreshData()
        },
      }
    )
  }

  const handleRemoveFromPrint = () => {
    removeFromPrintMutation.mutate(
      {
        photoIds: selectedPhotoIds,
      },
      {
        onSuccess: async () => {
          await refreshData()
        },
      }
    )
  }

  const handleDownload = useCallback(() => {
    if (!hasSelectedPhotos) return

    // Create an array of file sources for the selected photos
    const fileSources = photos
      .filter((photo) => photo.localSelected)
      .map((photo) => ({
        url: photo.url,
        filename: photo.filename,
      }))

    // Download the selected photos
    download(fileSources, {
      filename: `${folder?.name || "photos"}.zip`,
    })
  }, [download, photos, hasSelectedPhotos, folder?.name])

  if (sessionLoading || folderLoading || albumLoading || !session || !album) {
    return <></>
  }

  const userRole = session.user.user_role
  const showActions = ["admin", "photographer", "lab"].includes(userRole)

  const hasReachedPhotoLimit = photos.length >= album.maxPhotos

  const isDeleteEnabled = showActions && hasSelectedPhotos
  const isUploadEnabled = showActions && !hasSelectedPhotos

  const isDownloadEnabled =
    (showActions || album.downloadEnabled) && selectedPhotoIds.length > 0
  const isSelectionEnabled = showActions || album.selectionEnabled
  const isAddToSelectionEnabled = isSelectionEnabled && hasSelectedNotForPrint
  const isRemoveFromSelectionEnabled = isSelectionEnabled && hasSelectedForPrint

  return (
    <div className="flex flex-col sm:flex-row sm:items-center sm:flex-wrap gap-2 sm:gap-4">
      <div className="flex items-center space-x-2 sm:mr-auto">
        <Switch
          id="selected-only"
          checked={settings.showSelectedOnly}
          onCheckedChange={handleShowSelectedOnlyChange}
        />
        <Label htmlFor="selected-only">Show Selected</Label>
      </div>

      {isUploadEnabled && (
        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                onClick={() => setIsUploadDialogOpen(true)}
                disabled={hasReachedPhotoLimit}
              >
                <Upload className="mr-2 h-4 w-4" />
                Upload Photos
              </Button>
            </TooltipTrigger>
            {hasReachedPhotoLimit && (
              <TooltipContent>
                <p>Plan limit of {album.maxPhotos} photos per album reached</p>
              </TooltipContent>
            )}
          </Tooltip>
        </TooltipProvider>
      )}

      {isDeleteEnabled && (
        <Button
          variant="destructive"
          onClick={() => setIsDeleteDialogOpen(true)}
        >
          <Trash2 className="mr-2 h-4 w-4" />
          Delete
        </Button>
      )}

      {isAddToSelectionEnabled && (
        <Button
          onClick={handleAddToPrint}
          disabled={addToPrintMutation.isPending}
        >
          {addToPrintMutation.isPending ? (
            <Loader2 className="h-4 w-4 animate-spin mr-2" />
          ) : (
            <PlusCircle className="mr-2 h-4 w-4" />
          )}
          Add to Selection
        </Button>
      )}

      {isRemoveFromSelectionEnabled && (
        <Button
          onClick={handleRemoveFromPrint}
          variant="outline"
          disabled={removeFromPrintMutation.isPending}
        >
          {removeFromPrintMutation.isPending ? (
            <Loader2 className="h-4 w-4 animate-spin mr-2" />
          ) : (
            <MinusCircle className="mr-2 h-4 w-4" />
          )}
          Remove from Selection
        </Button>
      )}

      {isDownloadEnabled && (
        <Button
          onClick={handleDownload}
          variant="outline"
          disabled={isDownloading}
        >
          {isDownloading ? (
            <Loader2 className="h-4 w-4 animate-spin mr-2" />
          ) : (
            <Download className="mr-2 h-4 w-4" />
          )}
          Download
        </Button>
      )}

      {/* Dialogs */}

      <UploadPhotosDialog
        open={isUploadDialogOpen}
        onOpenChange={setIsUploadDialogOpen}
        folderId={folderId}
        onSuccess={refreshData}
      />
      <DeletePhotosDialog
        open={isDeleteDialogOpen}
        onOpenChange={setIsDeleteDialogOpen}
        photoIds={selectedPhotoIds}
        onSuccess={refreshData}
      />
    </div>
  )
}
