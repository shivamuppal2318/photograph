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
import { Input } from "@/components/ui/input"
import { PhoneInput } from "@/components/ui/phone-input"
import { Loader2 } from "lucide-react"
import { updateUser } from "@/app/actions/userActions"
import useMutation from "@/hooks/useMutation"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import type { UpdateUserInput } from "@/lib/validations/user"

interface EditUserDialogProps {
  isOpen: boolean
  onOpenChange: (open: boolean) => void
  user: UpdateUserInput | null
  onUserChange: (user: UpdateUserInput | null) => void
}

export function EditUserDialog({
  isOpen,
  onOpenChange,
  user,
  onUserChange,
}: EditUserDialogProps) {
  const queryClient = useQueryClient()
  const updateUserMutation = useMutation(updateUser)

  const handleEditUser = (e: React.FormEvent) => {
    e.preventDefault()
    if (!user) return

    updateUserMutation.mutate(user, {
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
          <DialogTitle>Edit User</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleEditUser}>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-4 items-center gap-4">
              <Input
                id="edit-name"
                value={user.displayName}
                disabled
                placeholder="Name"
                className="col-span-4"
              />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Input
                id="edit-email"
                value={user?.email}
                onChange={(e) =>
                  onUserChange({
                    ...user,
                    email: e.target.value,
                  })
                }
                placeholder="Email"
                className="col-span-4"
              />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <PhoneInput
                id="edit-phone"
                value={user.phone}
                onChange={(value) =>
                  onUserChange({
                    ...user,
                    phone: value,
                  })
                }
                className="col-span-4"
              />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Select
                value={user.role}
                onValueChange={(value: UpdateUserInput["role"]) =>
                  onUserChange({
                    ...user,
                    role: value,
                  })
                }
              >
                <SelectTrigger className="col-span-4">
                  <SelectValue placeholder="Select role" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="photographer">Photographer</SelectItem>
                  <SelectItem value="lab">Lab</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button type="submit" disabled={updateUserMutation.isPending}>
              {updateUserMutation.isPending ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin mr-2" />
                  Saving...
                </>
              ) : (
                "Save Changes"
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
