"use client"

import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Download, MoreVertical, Printer, Trash2 } from "lucide-react"
import { Photo } from "@/app/types/photos"
import { useQueryClient, useQuery } from "@tanstack/react-query"
import { useCallback } from "react"
import {
  addPhotosForPrint,
  removePhotosFromPrint,
  deletePhotos,
} from "@/lib/supabase/actions/photoActions"
import { fetchFolderData } from "@/lib/supabase/actions/folderActions"
import { fetchAlbumById } from "@/lib/supabase/actions/albumActions"
import useMutation from "@/hooks/useMutation"
import { useSession } from "@/providers/session-provider"
import useDownload from "@/hooks/use-download"

interface PhotoDropdownProps {
  photo: Photo
}

export function PhotoDropdown({ photo }: PhotoDropdownProps) {
  const queryClient = useQueryClient()
  const { session } = useSession()
  const { download } = useDownload()

  const { data: folderResponse } = useQuery({
    queryKey: ["folder", photo.folderId],
    queryFn: () => fetchFolderData(photo.folderId),
  })
  const folder = folderResponse?.data
  const { data: albumResponse } = useQuery({
    queryKey: ["album", folder?.albumId],
    queryFn: () => fetchAlbumById(folder?.albumId || ""),
    enabled: !!folder?.albumId,
  })
  const album = albumResponse?.data
  // Mutations
  const addToPrintMutation = useMutation(addPhotosForPrint)
  const removeFromPrintMutation = useMutation(removePhotosFromPrint)
  const deletePhotoMutation = useMutation(deletePhotos)

  // Event handlers
  const handleDownload = useCallback(() => {
    download(
      {
        url: photo.url,
        filename: photo.filename,
      },
      {
        filename: photo.filename,
      }
    )
  }, [photo, download])

  const refreshData = useCallback(async () => {
    await queryClient.invalidateQueries({
      queryKey: ["folder", photo.folderId, "photos"],
    })
  }, [queryClient, photo.folderId])

  const handleDelete = useCallback(
    (photoId: string) => {
      deletePhotoMutation.mutate(
        {
          photoIds: [photoId],
        },
        {
          onSuccess: async () => {
            // First update the local cache to immediately remove the photo
            const currentPhotosData = queryClient.getQueryData([
              "folder",
              photo.folderId,
              "photos",
            ]) as { success: boolean; data: Photo[] } | undefined

            if (currentPhotosData?.data) {
              queryClient.setQueryData(["folder", photo.folderId, "photos"], {
                success: true,
                data: currentPhotosData.data.filter((p) => p.id !== photoId),
              })
            }
          },
        }
      )
    },
    [deletePhotoMutation, queryClient, photo.folderId]
  )

  const handleTogglePrint = useCallback(
    (photoId: string, isSelected: boolean) => {
      const mutation = isSelected ? removeFromPrintMutation : addToPrintMutation

      mutation.mutate(
        {
          photoIds: [photoId],
        },
        {
          onSuccess: async () => {
            await refreshData()
          },
        }
      )
    },
    [addToPrintMutation, removeFromPrintMutation, refreshData]
  )

  if (!album || !session) {
    return null
  }

  const userRole = session.user.user_role
  const isAdmin = ["photographer", "lab", "admin"].includes(userRole)
  const isSelectionEnabled = isAdmin || album.selectionEnabled
  const isDownloadEnabled = isAdmin || album.downloadEnabled
  const isDeleteEnabled = isAdmin

  if (![isDeleteEnabled, isDownloadEnabled, isSelectionEnabled].some(Boolean)) {
    return null
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          className="absolute top-2 right-2 p-1 h-auto hover:bg-transparent focus-visible:ring-0 focus-visible:ring-offset-0"
        >
          <MoreVertical />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        {isDownloadEnabled && (
          <DropdownMenuItem onClick={handleDownload}>
            <Download className="mr-2 h-4 w-4" />
            Download
          </DropdownMenuItem>
        )}
        {isDeleteEnabled && (
          <DropdownMenuItem onClick={() => handleDelete(photo.id)}>
            <Trash2 className="mr-2 h-4 w-4" />
            Delete
          </DropdownMenuItem>
        )}
        {isSelectionEnabled && (
          <DropdownMenuItem
            onClick={() => handleTogglePrint(photo.id, !!photo.selected)}
          >
            <Printer className="mr-2 h-4 w-4" />
            {photo.selected ? "Remove from Selection" : "Add to Selection"}
          </DropdownMenuItem>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
