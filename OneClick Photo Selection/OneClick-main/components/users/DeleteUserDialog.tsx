"use client"

import { useQueryClient } from "@tanstack/react-query"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Loader2 } from "lucide-react"
import { deleteUser } from "@/app/actions/userActions"
import useMutation from "@/hooks/useMutation"
import type { UpdateUserInput } from "@/lib/validations/user"

interface DeleteUserDialogProps {
  isOpen: boolean
  onOpenChange: (open: boolean) => void
  user: UpdateUserInput | null
  onUserChange: (user: UpdateUserInput | null) => void
}

export function DeleteUserDialog({
  isOpen,
  onOpenChange,
  user,
  onUserChange,
}: DeleteUserDialogProps) {
  const queryClient = useQueryClient()
  const deleteUserMutation = useMutation(deleteUser)

  const handleDeleteUser = () => {
    if (!user) return

    deleteUserMutation.mutate(user, {
      onSuccess: async () => {
        await queryClient.invalidateQueries({ queryKey: ["profiles"] })
        onOpenChange(false)
        onUserChange(null)
      },
    })
  }

  if (!user) return null

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Confirm Deletion</DialogTitle>
        </DialogHeader>
        <p>Are you sure you want to delete this user?</p>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button
            variant="destructive"
            onClick={handleDeleteUser}
            disabled={deleteUserMutation.isPending}
          >
            {deleteUserMutation.isPending ? (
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
