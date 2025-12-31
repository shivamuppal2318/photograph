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
import { createFlipbook } from "@/lib/supabase/actions/flipbookActions"
import useMutation from "@/hooks/useMutation"
import { Loader2 } from "lucide-react"
import useUpload from "@/hooks/use-upload"
import { Progress } from "@/components/ui/progress"
import { useQueryClient } from "@tanstack/react-query"

interface CreateFlipbookDialogProps {
  albumId: string
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function CreateFlipbookDialog({
  albumId,
  open,
  onOpenChange,
}: CreateFlipbookDialogProps) {
  const queryClient = useQueryClient()
  const [newFlipbookName, setNewFlipbookName] = useState("")
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const createFlipbookMutation = useMutation(createFlipbook)
  const { upload, isUploading: isUploadHookBusy, progress } = useUpload()
  const isUploading = isUploadHookBusy || createFlipbookMutation.isPending

  const handleCreateFlipbook = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!selectedFile) return

    try {
      const [uploadedFile] = await upload([selectedFile])
      if (!uploadedFile) return

      createFlipbookMutation.mutate(
        {
          name: newFlipbookName,
          albumId,
          file: uploadedFile,
        },
        {
          onSuccess: async () => {
            onOpenChange(false)
            setNewFlipbookName("")
            setSelectedFile(null)
            await queryClient.invalidateQueries({
              queryKey: ["flipbooks", albumId],
            })
          },
        }
      )
    } catch (error) {
      console.error("Error during upload:", error)
    }
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setSelectedFile(e.target.files[0])
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Create New Flipbook</DialogTitle>
          <DialogDescription>
            Upload a PDF file to create a new flipbook.
          </DialogDescription>
        </DialogHeader>
        {isUploading ? (
          <div className="mt-4 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">
                Uploading File
              </span>
              <span className="text-sm">{progress}%</span>
            </div>
            <Progress value={progress} />
          </div>
        ) : (
          <form onSubmit={handleCreateFlipbook}>
            <div className="grid gap-4 py-4">
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="flipbook-name" className="text-right">
                  Name
                </Label>
                <Input
                  id="flipbook-name"
                  value={newFlipbookName}
                  onChange={(e) => setNewFlipbookName(e.target.value)}
                  className="col-span-3"
                  required
                />
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="pdf" className="text-right">
                  PDF File
                </Label>
                <Input
                  id="pdf"
                  type="file"
                  accept=".pdf"
                  onChange={handleFileChange}
                  className="col-span-3"
                  required
                />
              </div>
            </div>
            <DialogFooter>
              <Button type="submit" disabled={!selectedFile || isUploading}>
                {isUploading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin mr-2" />
                    Creating...
                  </>
                ) : (
                  "Create Flipbook"
                )}
              </Button>
            </DialogFooter>
          </form>
        )}
      </DialogContent>
    </Dialog>
  )
}
