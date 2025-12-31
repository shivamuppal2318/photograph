import { Button } from "@/components/ui/button"
import { Loader2 } from "lucide-react"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"

import { OneClickLinkRequest } from "@/app/types/oneClickLick"
import { updateOneClickRequest } from "@/lib/supabase/actions/oneClickActions"
import useMutation from "@/hooks/useMutation"

interface ApproveDialogProps {
  request: OneClickLinkRequest
  open: boolean
  onOpenChange: (open: boolean) => void
  onApprove: () => void
}

export function ApproveDialog({
  request,
  open,
  onOpenChange,
  onApprove,
}: ApproveDialogProps) {
  const updateRequestMutation = useMutation(updateOneClickRequest)

  const handleApprove = async () => {
    updateRequestMutation.mutate(
      {
        requestId: request.id,
        status: "approved",
      },
      {
        onSuccess: () => {
          onOpenChange(false)
          onApprove()
        },
      }
    )
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[600px]">
        <DialogHeader>
          <DialogTitle>Approve OneClick Link Request</DialogTitle>
          <DialogDescription>
            Review user details and set subscription details
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-6 py-4">
          <div className="grid grid-cols-2 gap-6">
            <div className="space-y-4">
              <div>
                <div className="font-medium mb-1">User Name</div>
                <div className="text-sm text-muted-foreground">
                  {request.userName}
                </div>
              </div>
              <div>
                <div className="font-medium mb-1">OneClick ID</div>
                <div className="text-sm text-muted-foreground">
                  {request.oneClickId}
                </div>
              </div>
            </div>
            <div className="space-y-4">
              <div>
                <div className="font-medium mb-1">Email</div>
                <div className="text-sm text-muted-foreground">
                  {request.userEmail}
                </div>
              </div>
              <div>
                <div className="font-medium mb-1">Phone</div>
                <div className="text-sm text-muted-foreground">
                  {request.userPhone}
                </div>
              </div>
            </div>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button
            onClick={handleApprove}
            disabled={updateRequestMutation.isPending}
          >
            {updateRequestMutation.isPending ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin mr-2" />
                Approving...
              </>
            ) : (
              "Approve Request"
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
