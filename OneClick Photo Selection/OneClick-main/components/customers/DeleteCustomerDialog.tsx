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
import { Loader2 } from "lucide-react"
import { deleteCustomer } from "@/lib/supabase/actions/customerActions"
import useMutation from "@/hooks/useMutation"
import type { UpdateCustomerInput } from "@/lib/validations/customer"

interface DeleteCustomerDialogProps {
  isOpen: boolean
  onOpenChange: (open: boolean) => void
  customer: UpdateCustomerInput | null
  onCustomerChange: (customer: UpdateCustomerInput | null) => void
}

export function DeleteCustomerDialog({
  isOpen,
  onOpenChange,
  customer,
  onCustomerChange,
}: DeleteCustomerDialogProps) {
  const queryClient = useQueryClient()
  const deleteCustomerMutation = useMutation(deleteCustomer)

  const handleDeleteCustomer = () => {
    if (customer) {
      deleteCustomerMutation.mutate(customer.id, {
        onSuccess: async () => {
          await queryClient.invalidateQueries({ queryKey: ["customers"] })
          onOpenChange(false)
          onCustomerChange(null)
        },
      })
    }
  }

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Confirm Deletion</DialogTitle>
        </DialogHeader>
        <p>Are you sure you want to delete this customer?</p>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button
            variant="destructive"
            onClick={handleDeleteCustomer}
            disabled={deleteCustomerMutation.isPending}
          >
            {deleteCustomerMutation.isPending ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin mr-2" />
                Deleting...
              </>
            ) : (
              "Delete"
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
