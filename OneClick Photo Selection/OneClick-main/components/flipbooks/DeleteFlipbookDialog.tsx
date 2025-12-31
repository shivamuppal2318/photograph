import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog"
import { deleteFlipbook } from "@/lib/supabase/actions/flipbookActions"
import useMutation from "@/hooks/useMutation"
import { useQueryClient } from "@tanstack/react-query"
import { Loader2 } from "lucide-react"

interface DeleteFlipbookDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  flipbookId: string
}

export function DeleteFlipbookDialog({
  open,
  onOpenChange,
  flipbookId,
}: DeleteFlipbookDialogProps) {
  const queryClient = useQueryClient()
  const deleteFlipbookMutation = useMutation(deleteFlipbook)

  const handleDeleteFlipbook = async () => {
    if (!flipbookId) return

    deleteFlipbookMutation.mutate(
      { flipbookId },
      {
        onSuccess: async () => {
          await queryClient.invalidateQueries({ queryKey: ["flipbooks"] })
          onOpenChange(false)
        },
      }
    )
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Confirm Deletion</DialogTitle>
        </DialogHeader>
        <p>Are you sure you want to delete this flipbook?</p>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button
            variant="destructive"
            onClick={handleDeleteFlipbook}
            disabled={deleteFlipbookMutation.isPending}
          >
            {deleteFlipbookMutation.isPending ? (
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
