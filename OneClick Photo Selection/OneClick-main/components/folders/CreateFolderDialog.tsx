import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { createFolder } from "@/lib/supabase/actions/folderActions"
import useMutation from "@/hooks/useMutation"
import { useQueryClient } from "@tanstack/react-query"

interface CreateFolderDialogProps {
  albumId: string
  isOpen: boolean
  onOpenChange: (open: boolean) => void
}

export function CreateFolderDialog({
  albumId,
  isOpen,
  onOpenChange,
}: CreateFolderDialogProps) {
  const queryClient = useQueryClient()
  const [newFolderName, setNewFolderName] = useState("")
  const createFolderMutation = useMutation(createFolder)

  const handleCreateFolder = (e: React.FormEvent) => {
    e.preventDefault()

    createFolderMutation.mutate(
      {
        albumId,
        name: newFolderName,
      },
      {
        onSuccess: async () => {
          await queryClient.invalidateQueries({
            queryKey: ["album", albumId, "folders"],
          })
          onOpenChange(false)
          setNewFolderName("")
        },
      }
    )
  }

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Create New Folder</DialogTitle>
          <DialogDescription>
            Enter the name for the new folder.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleCreateFolder}>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="folderName" className="text-right">
                Name
              </Label>
              <Input
                id="folderName"
                value={newFolderName}
                onChange={(e) => setNewFolderName(e.target.value)}
                className="col-span-3"
              />
            </div>
          </div>
          <DialogFooter>
            <Button type="submit" disabled={createFolderMutation.isPending}>
              {createFolderMutation.isPending ? "Creating..." : "Create Folder"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
