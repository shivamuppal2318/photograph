"use client"

import { useState } from "react"
import { useQueryClient } from "@tanstack/react-query"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { PhoneInput } from "@/components/ui/phone-input"
import { Loader2 } from "lucide-react"
import { createCustomer } from "@/lib/supabase/actions/customerActions"
import useMutation from "@/hooks/useMutation"
import type { CreateCustomerInput } from "@/lib/validations/customer"

interface AddCustomerDialogProps {
  isOpen: boolean
  onOpenChange: (open: boolean) => void
}

const blankCustomer: CreateCustomerInput = {
  name: "",
  email: "",
  phone: "",
}

export function AddCustomerDialog({
  isOpen,
  onOpenChange,
}: AddCustomerDialogProps) {
  const [newCustomer, setNewCustomer] =
    useState<CreateCustomerInput>(blankCustomer)
  const queryClient = useQueryClient()
  const createCustomerMutation = useMutation(createCustomer)

  const handleCreateCustomer = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newCustomer) return

    createCustomerMutation.mutate(newCustomer, {
      onSuccess: async () => {
        await queryClient.invalidateQueries({ queryKey: ["customers"] })
        onOpenChange(false)
        setNewCustomer(blankCustomer)
      },
    })
  }

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Add New Customer</DialogTitle>
          <DialogDescription>Create a new customer account.</DialogDescription>
        </DialogHeader>
        <form onSubmit={handleCreateCustomer}>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="name" className="text-right">
                Name
              </Label>
              <Input
                id="name"
                name="name"
                className="col-span-3"
                value={newCustomer.name}
                onChange={(e) =>
                  setNewCustomer({
                    ...newCustomer,
                    name: e.target.value,
                  })
                }
                required
              />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="email" className="text-right">
                Email
              </Label>
              <Input
                id="email"
                name="email"
                type="email"
                className="col-span-3"
                value={newCustomer.email}
                onChange={(e) =>
                  setNewCustomer({
                    ...newCustomer,
                    email: e.target.value,
                  })
                }
                required
              />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="phone" className="text-right">
                Phone
              </Label>
              <PhoneInput
                id="phone"
                value={newCustomer.phone}
                onChange={(value) =>
                  setNewCustomer({
                    ...newCustomer,
                    phone: value,
                  })
                }
                className="col-span-3"
                required
              />
            </div>
          </div>
          <DialogFooter>
            <Button type="submit" disabled={createCustomerMutation.isPending}>
              {createCustomerMutation.isPending ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin mr-2" />
                  Creating...
                </>
              ) : (
                "Create Customer"
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
