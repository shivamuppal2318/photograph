"use client"

import { useState } from "react"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Button } from "@/components/ui/button"
import { Pencil, Trash2, ImageIcon, HardDriveIcon } from "lucide-react"
import { formatBytes } from "@/lib/utils"
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import type { UpdateCustomerInput } from "@/lib/validations/customer"
import { EditCustomerDialog } from "./EditCustomerDialog"
import { DeleteCustomerDialog } from "./DeleteCustomerDialog"
import { Customer } from "@/app/types/customers"

type CustomersTableProps = {
  customers: Customer[]
}

export function CustomersTable({ customers }: CustomersTableProps) {
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false)
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false)
  const [currentCustomer, setCurrentCustomer] =
    useState<UpdateCustomerInput | null>(null)

  const handleEditCustomer = (customer: UpdateCustomerInput) => {
    setCurrentCustomer(customer)
    setIsEditDialogOpen(true)
  }

  const handleDeleteCustomer = (customer: UpdateCustomerInput) => {
    setCurrentCustomer(customer)
    setIsDeleteDialogOpen(true)
  }

  return (
    <>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Name</TableHead>
            <TableHead>Email</TableHead>
            <TableHead>Phone</TableHead>
            <TableHead>Albums</TableHead>
            <TableHead>Photos</TableHead>
            <TableHead>Storage Used</TableHead>
            <TableHead>Actions</TableHead>
          </TableRow>
        </TableHeader>

        <TableBody>
          {customers.map((customer) => (
            <TableRow key={customer.id} className="whitespace-nowrap">
              <TableCell>{customer.name}</TableCell>
              <TableCell>{customer.email}</TableCell>
              <TableCell>{customer.phone}</TableCell>
              <TableCell>{customer.albums}</TableCell>
              <TableCell>
                <div className="flex items-center">
                  <ImageIcon className="h-4 w-4 mr-2 text-muted-foreground" />
                  {customer.photosCount}
                </div>
              </TableCell>
              <TableCell>
                <div className="flex items-center">
                  <HardDriveIcon className="h-4 w-4 mr-2 text-muted-foreground" />
                  {formatBytes(customer.storageUsed)}
                </div>
              </TableCell>
              <TableCell>
                <div className="flex items-center space-x-1">
                  <TooltipProvider>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() =>
                            handleEditCustomer(customer as UpdateCustomerInput)
                          }
                        >
                          <Pencil className="h-4 w-4" />
                        </Button>
                      </TooltipTrigger>
                      <TooltipContent>
                        <p>Edit Customer</p>
                      </TooltipContent>
                    </Tooltip>
                  </TooltipProvider>

                  <TooltipProvider>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() =>
                            handleDeleteCustomer(
                              customer as UpdateCustomerInput
                            )
                          }
                        >
                          <Trash2 className="h-4 w-4 text-red-500" />
                        </Button>
                      </TooltipTrigger>
                      <TooltipContent>
                        <p>Delete Customer</p>
                      </TooltipContent>
                    </Tooltip>
                  </TooltipProvider>
                </div>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>

      <EditCustomerDialog
        isOpen={isEditDialogOpen}
        onOpenChange={setIsEditDialogOpen}
        customer={currentCustomer}
        onCustomerChange={setCurrentCustomer}
      />

      <DeleteCustomerDialog
        isOpen={isDeleteDialogOpen}
        onOpenChange={setIsDeleteDialogOpen}
        customer={currentCustomer}
        onCustomerChange={setCurrentCustomer}
      />
    </>
  )
}
