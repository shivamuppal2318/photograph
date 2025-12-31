"use client"

import { useState } from "react"
import { useQueryClient } from "@tanstack/react-query"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { PhoneInput } from "@/components/ui/phone-input"
import { Loader2 } from "lucide-react"
import { createUser } from "@/app/actions/userActions"
import useMutation from "@/hooks/useMutation"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import type { CreateUserInput } from "@/lib/validations/user"

interface CreateUserDialogProps {
  isOpen: boolean
  onOpenChange: (open: boolean) => void
}

const blankNewUser = {
  displayName: "",
  email: "",
  phone: "",
  role: "",
  password: "",
}

export function CreateUserDialog({
  isOpen,
  onOpenChange,
}: CreateUserDialogProps) {
  const [newUser, setNewUser] = useState(blankNewUser)
  const queryClient = useQueryClient()
  const createUserMutation = useMutation(createUser)

  const handleCreateUser = (e: React.FormEvent) => {
    e.preventDefault()

    createUserMutation.mutate(newUser as CreateUserInput, {
      onSuccess: async () => {
        onOpenChange(false)
        setNewUser(blankNewUser)
        await queryClient.invalidateQueries({ queryKey: ["profiles"] })
      },
    })
  }

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Create User</DialogTitle>
          <DialogDescription>Add a new user to the system.</DialogDescription>
        </DialogHeader>
        <form onSubmit={handleCreateUser}>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-4 items-center gap-4">
              <Select
                value={newUser.role}
                onValueChange={(value: CreateUserInput["role"]) =>
                  setNewUser({ ...newUser, role: value })
                }
                required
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
            <div className="grid grid-cols-4 items-center gap-4">
              <Input
                id="create-name"
                value={newUser.displayName}
                onChange={(e) =>
                  setNewUser({ ...newUser, displayName: e.target.value })
                }
                placeholder="Name"
                className="col-span-4"
                required
              />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <PhoneInput
                id="create-phone"
                value={newUser.phone}
                onChange={(value) => setNewUser({ ...newUser, phone: value })}
                className="col-span-4"
                required
              />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Input
                id="create-email"
                value={newUser.email}
                onChange={(e) =>
                  setNewUser({ ...newUser, email: e.target.value })
                }
                placeholder="Email"
                className="col-span-4"
                required
              />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Input
                id="create-password"
                type="password"
                value={newUser.password}
                onChange={(e) =>
                  setNewUser({ ...newUser, password: e.target.value })
                }
                placeholder="Password"
                className="col-span-4"
                required
              />
            </div>
          </div>
          <DialogFooter>
            <Button type="submit" disabled={createUserMutation.isPending}>
              {createUserMutation.isPending ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin mr-2" />
                  Creating...
                </>
              ) : (
                "Create User"
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
