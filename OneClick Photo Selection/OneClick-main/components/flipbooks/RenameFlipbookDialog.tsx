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
import { updateFlipbook } from "@/lib/supabase/actions/flipbookActions"
import useMutation from "@/hooks/useMutation"
import { useQueryClient } from "@tanstack/react-query"
import { Loader2 } from "lucide-react"

interface RenameFlipbookDialogProps {
  flipbookId: string | null
  currentName: string
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function RenameFlipbookDialog({
  flipbookId,
  currentName,
  open,
  onOpenChange,
}: RenameFlipbookDialogProps) {
  const queryClient = useQueryClient()
  const [name, setName] = useState(currentName)
  const [error, setError] = useState<string | null>(null)
  const renameFlipbookMutation = useMutation(updateFlipbook)

  useEffect(() => {
    setName(currentName)
    setError(null)
    renameFlipbookMutation.reset()
  }, [currentName, open])

  const handleRename = (e: React.FormEvent) => {
    e.preventDefault()
    if (!flipbookId || !name.trim()) {
      setError("Name cannot be empty")
      return
    }
    setError(null)
    renameFlipbookMutation.mutate(
      { flipbookId, name: name.trim() },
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
          <DialogTitle>Rename Flipbook</DialogTitle>
          <DialogDescription>Change the flipbook name.</DialogDescription>
        </DialogHeader>
        <form onSubmit={handleRename}>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="flipbookName" className="text-right">
                Name
              </Label>
              <Input
                id="flipbookName"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="col-span-3"
                disabled={renameFlipbookMutation.isPending}
              />
            </div>
            {error && (
              <div className="col-span-4 text-destructive text-sm">{error}</div>
            )}
          </div>
          <DialogFooter>
            <Button
              type="submit"
              disabled={
                renameFlipbookMutation.isPending ||
                renameFlipbookMutation.isSuccess
              }
            >
              {renameFlipbookMutation.isPending ||
              renameFlipbookMutation.isSuccess ? (
                <>
                  <Loader2 className="animate-spin mr-2" />
                  Renaming
                </>
              ) : (
                "Rename Flipbook"
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
