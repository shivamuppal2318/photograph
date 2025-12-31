"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Loader2 } from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import { useQuery, useQueryClient } from "@tanstack/react-query"
import {
  updateAlbum,
  fetchAlbumById,
} from "@/lib/supabase/actions/albumActions"
import useMutation from "@/hooks/useMutation"

interface RenameAlbumDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  albumId: string
}

export function RenameAlbumDialog({
  open,
  onOpenChange,
  albumId,
}: RenameAlbumDialogProps) {
  const [name, setName] = useState("")
  const { toast } = useToast()
  const queryClient = useQueryClient()
  const renameAlbumMutation = useMutation(updateAlbum)

  const { data: albumResponse, isLoading } = useQuery({
    queryKey: ["album", albumId],
    queryFn: () => fetchAlbumById(albumId),
    enabled: open, // Only fetch when dialog is open
  })

  useEffect(() => {
    if (albumResponse?.data) {
      setName(albumResponse.data.name)
    }
  }, [albumResponse])

  const handleRename = async () => {
    if (!name.trim()) {
      toast({
        title: "Invalid name",
        description: "Album name cannot be empty",
        variant: "destructive",
      })
      return
    }

    renameAlbumMutation.mutate(
      {
        id: albumId,
        name: name.trim(),
      },
      {
        onSuccess: () => {
          toast({
            title: "Album renamed",
            description: "The album has been renamed successfully",
          })
          onOpenChange(false)
          queryClient.invalidateQueries({ queryKey: ["album", albumId] })
        },
        onError: (error) => {
          toast({
            title: "Failed to rename album",
            description: error.message || "An unexpected error occurred",
            variant: "destructive",
          })
        },
      }
    )
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Rename Album</DialogTitle>
          <DialogDescription>
            Enter a new name for your album.
          </DialogDescription>
        </DialogHeader>
        <div className="flex flex-col gap-4 py-4">
          <div className="flex flex-col gap-2">
            <Label htmlFor="album-name">Album Name</Label>
            <Input
              id="album-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Enter album name"
              autoFocus
              disabled={isLoading}
            />
          </div>
        </div>
        <DialogFooter>
          <Button
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={renameAlbumMutation.isPending || isLoading}
          >
            Cancel
          </Button>
          <Button
            onClick={handleRename}
            disabled={renameAlbumMutation.isPending || isLoading}
          >
            {renameAlbumMutation.isPending ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Renaming...
              </>
            ) : isLoading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Loading...
              </>
            ) : (
              "Rename Album"
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
