import { useState, useEffect } from "react"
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
import { updateFolder } from "@/lib/supabase/actions/folderActions"
import useMutation from "@/hooks/useMutation"
import { useQueryClient } from "@tanstack/react-query"
import { Folder } from "@/app/types/folders"
import { Loader2 } from "lucide-react"

interface RenameFolderDialogProps {
  folderToRename: Folder | null
  isOpen: boolean
  onOpenChange: (open: boolean) => void
}

export function RenameFolderDialog({
  folderToRename,
  isOpen,
  onOpenChange,
}: RenameFolderDialogProps) {
  const queryClient = useQueryClient()
  const [folderName, setFolderName] = useState("")
  const updateFolderMutation = useMutation(updateFolder)

  useEffect(() => {
    if (folderToRename) {
      setFolderName(folderToRename.name)
    }
    updateFolderMutation.reset()
  }, [folderToRename, isOpen])

  const handleRenameFolder = (e: React.FormEvent) => {
    e.preventDefault()
    if (!folderToRename) return
    updateFolderMutation.mutate(
      {
        folderId: folderToRename.id.toString(),
        name: folderName,
      },
      {
        onSuccess: async () => {
          await queryClient.invalidateQueries({
            queryKey: ["album", folderToRename.albumId, "folders"],
          })
          await queryClient.invalidateQueries({
            queryKey: ["folder", folderToRename.id],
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
          <DialogTitle>Rename Folder</DialogTitle>
          <DialogDescription>Change the folder name.</DialogDescription>
        </DialogHeader>
        <form onSubmit={handleRenameFolder}>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="folderName" className="text-right">
                Name
              </Label>
              <Input
                id="folderName"
                value={folderName}
                onChange={(e) => setFolderName(e.target.value)}
                className="col-span-3"
              />
            </div>
          </div>
          <DialogFooter>
            <Button
              type="submit"
              disabled={
                updateFolderMutation.isPending || updateFolderMutation.isSuccess
              }
            >
              {updateFolderMutation.isPending ||
              updateFolderMutation.isSuccess ? (
                <>
                  <Loader2 className="animate-spin mr-2" />
                  Renaming
                </>
              ) : (
                "Rename Folder"
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
