import { Loader2 } from "lucide-react"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"

import { OneClickLinkRequest } from "@/app/types/oneClickLick"
import { updateOneClickRequest } from "@/lib/supabase/actions/oneClickActions"
import useMutation from "@/hooks/useMutation"

interface RejectDialogProps {
  request: OneClickLinkRequest
  open: boolean
  onOpenChange: (open: boolean) => void
  onReject: () => void
}

export function RejectDialog({
  request,
  open,
  onOpenChange,
  onReject,
}: RejectDialogProps) {
  const updateRequestMutation = useMutation(updateOneClickRequest)

  const handleReject = async () => {
    updateRequestMutation.mutate(
      {
        requestId: request.id,
        status: "rejected",
      },
      {
        onSuccess: () => {
          onOpenChange(false)
          onReject()
        },
      }
    )
  }

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Are you sure?</AlertDialogTitle>
          <AlertDialogDescription>
            This will reject the OneClick link request for {request.oneClickId}.
            This action cannot be undone.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel onClick={() => onOpenChange(false)}>
            Cancel
          </AlertDialogCancel>
          <AlertDialogAction
            onClick={handleReject}
            disabled={updateRequestMutation.isPending}
            className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
          >
            {updateRequestMutation.isPending ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin mr-2" />
                Rejecting...
              </>
            ) : (
              "Reject Request"
            )}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
