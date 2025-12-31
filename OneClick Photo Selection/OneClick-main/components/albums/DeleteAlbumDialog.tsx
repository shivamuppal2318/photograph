import { useQueryClient } from "@tanstack/react-query"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog"
import { deleteAlbum } from "@/lib/supabase/actions/albumActions"
import useMutation from "@/hooks/useMutation"
import { AlbumData } from "@/app/types/albums"

interface AlbumsResponse {
  data: AlbumData[]
  success: boolean
}

interface DeleteAlbumDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  albumId: string
  onSuccess?: () => void
}

export function DeleteAlbumDialog({
  open,
  onOpenChange,
  albumId,
  onSuccess,
}: DeleteAlbumDialogProps) {
  const queryClient = useQueryClient()
  const deleteAlbumMutation = useMutation(deleteAlbum)

  const handleDeleteAlbum = async () => {
    if (!albumId) return

    deleteAlbumMutation.mutate(albumId, {
      onSuccess: async (response) => {
        if (response.success) {
          await queryClient.invalidateQueries({ queryKey: ["albums"] })
          queryClient.setQueryData(
            ["albums"],
            (oldData: AlbumsResponse | undefined) => {
              if (!oldData?.data) return oldData
              return {
                ...oldData,
                data: oldData.data.filter(
                  (album: AlbumData) => album.id !== albumId
                ),
              }
            }
          )
          onOpenChange(false)
          onSuccess?.()
        }
      },
    })
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Confirm Deletion</DialogTitle>
        </DialogHeader>
        <p>Are you sure you want to delete this album?</p>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button
            variant="destructive"
            onClick={handleDeleteAlbum}
            disabled={deleteAlbumMutation.isPending || !albumId}
          >
            {deleteAlbumMutation.isPending ? "Deleting..." : "Delete"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
