import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { deleteFolder } from "@/lib/supabase/actions/folderActions"
import useMutation from "@/hooks/useMutation"
import { useQueryClient } from "@tanstack/react-query"
import { Folder } from "@/app/types/folders"

interface DeleteFolderDialogProps {
  folderToDelete: Folder | null
  isOpen: boolean
  onOpenChange: (open: boolean) => void
}

export function DeleteFolderDialog({
  folderToDelete,
  isOpen,
  onOpenChange,
}: DeleteFolderDialogProps) {
  const queryClient = useQueryClient()
  const deleteFolderMutation = useMutation(deleteFolder)

  const handleDeleteFolder = () => {
    if (!folderToDelete) return

    deleteFolderMutation.mutate(
      {
        folderId: folderToDelete.id.toString(),
      },
      {
        onSuccess: async () => {
          await queryClient.invalidateQueries({
            queryKey: ["album", folderToDelete.albumId],
          })
          onOpenChange(false)
        },
      }
    )
  }

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Confirm Folder Deletion</DialogTitle>
        </DialogHeader>
        <p>Are you sure you want to delete this folder?</p>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button
            variant="destructive"
            onClick={handleDeleteFolder}
            disabled={deleteFolderMutation.isPending}
          >
            {deleteFolderMutation.isPending ? "Deleting..." : "Delete"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
