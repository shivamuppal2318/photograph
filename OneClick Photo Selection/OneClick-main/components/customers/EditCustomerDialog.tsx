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
import { Input } from "@/components/ui/input"
import { PhoneInput } from "@/components/ui/phone-input"
import { Loader2 } from "lucide-react"
import { updateCustomer } from "@/lib/supabase/actions/customerActions"
import useMutation from "@/hooks/useMutation"
import type { UpdateCustomerInput } from "@/lib/validations/customer"

interface EditCustomerDialogProps {
  isOpen: boolean
  onOpenChange: (open: boolean) => void
  customer: UpdateCustomerInput | null
  onCustomerChange: (customer: UpdateCustomerInput | null) => void
}

export function EditCustomerDialog({
  isOpen,
  onOpenChange,
  customer,
  onCustomerChange,
}: EditCustomerDialogProps) {
  const queryClient = useQueryClient()
  const updateCustomerMutation = useMutation(updateCustomer)

  const handleEditCustomer = (e: React.FormEvent) => {
    e.preventDefault()
    if (!customer) return

    updateCustomerMutation.mutate(
      {
        id: customer.id,
        name: customer.name,
        email: customer.email,
        phone: customer.phone,
      },
      {
        onSuccess: async () => {
          await queryClient.invalidateQueries({ queryKey: ["customers"] })
          onOpenChange(false)
          onCustomerChange(null)
        },
      }
    )
  }

  if (!customer) return null

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Edit Customer</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleEditCustomer}>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-4 items-center gap-4">
              <Input
                id="edit-name"
                value={customer.name}
                onChange={(e) =>
                  onCustomerChange({
                    ...customer,
                    name: e.target.value,
                  })
                }
                placeholder="Name"
                className="col-span-4"
              />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Input
                id="edit-email"
                value={customer.email}
                onChange={(e) =>
                  onCustomerChange({
                    ...customer,
                    email: e.target.value,
                  })
                }
                placeholder="Email"
                className="col-span-4"
              />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <PhoneInput
                id="edit-phone"
                value={customer.phone || ""}
                onChange={(value) =>
                  onCustomerChange({
                    ...customer,
                    phone: value,
                  })
                }
                className="col-span-4"
                required
              />
            </div>
          </div>
          <DialogFooter>
            <Button type="submit" disabled={updateCustomerMutation.isPending}>
              {updateCustomerMutation.isPending ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin mr-2" />
                  Saving...
                </>
              ) : (
                "Save Changes"
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
