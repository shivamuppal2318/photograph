"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Check, Loader2 } from "lucide-react"
import { markAlbumSelectionComplete } from "@/lib/supabase/actions/albumActions"
import useMutation from "@/hooks/useMutation"
import { useQueryClient } from "@tanstack/react-query"

interface SelectionCompleteButtonProps {
  albumId: string
}

export function SelectionCompleteButton({
  albumId,
}: SelectionCompleteButtonProps) {
  const queryClient = useQueryClient()
  const [isConfirmDialogOpen, setIsConfirmDialogOpen] = useState(false)
  const markCompleteMutation = useMutation(markAlbumSelectionComplete)
  const handleMarkComplete = () => {
    markCompleteMutation.mutate(albumId, {
      onSuccess: async () => {
        setIsConfirmDialogOpen(false)
        await queryClient.invalidateQueries({ queryKey: ["album", albumId] })
      },
    })
  }

  return (
    <>
      <Button
        onClick={() => setIsConfirmDialogOpen(true)}
        variant="outline"
        className="gap-2"
      >
        <Check className="h-4 w-4" />
        Mark Selection Complete
      </Button>

      <Dialog open={isConfirmDialogOpen} onOpenChange={setIsConfirmDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Confirm Selection Complete</DialogTitle>
            <DialogDescription>
              Are you sure you want to mark this album selection as complete?
              You will not be able to make any further changes to the
              selections.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setIsConfirmDialogOpen(false)}
              disabled={markCompleteMutation.isPending}
            >
              Cancel
            </Button>
            <Button
              onClick={handleMarkComplete}
              disabled={markCompleteMutation.isPending}
            >
              {markCompleteMutation.isPending ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Confirming...
                </>
              ) : (
                "Confirm"
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )
}
