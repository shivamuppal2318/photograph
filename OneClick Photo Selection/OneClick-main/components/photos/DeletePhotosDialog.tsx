"use client"

import { useCallback } from "react"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog"
import { Loader2 } from "lucide-react"
import { deletePhotos } from "@/lib/supabase/actions/photoActions"
import useMutation from "@/hooks/useMutation"

export interface DeletePhotosDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  photoIds: string[]
  onSuccess?: () => void
}

export function DeletePhotosDialog({
  open,
  onOpenChange,
  photoIds,
  onSuccess,
}: DeletePhotosDialogProps) {
  const deletePhotosMutation = useMutation(deletePhotos)

  const handleDelete = useCallback(() => {
    deletePhotosMutation.mutate(
      {
        photoIds,
      },
      {
        onSuccess: () => {
          onOpenChange(false)
          if (onSuccess) {
            onSuccess()
          }
        },
      }
    )
  }, [deletePhotosMutation, photoIds, onOpenChange, onSuccess])

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Confirm Deletion</DialogTitle>
        </DialogHeader>
        <p>Are you sure you want to delete the selected photos?</p>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button
            variant="destructive"
            onClick={handleDelete}
            disabled={deletePhotosMutation.isPending}
          >
            {deletePhotosMutation.isPending ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin mr-2" />
                Deleting...
              </>
            ) : (
              "Delete"
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
