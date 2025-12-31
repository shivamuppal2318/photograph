"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { PlusCircle } from "lucide-react"
import { AddCustomerDialog } from "@/components/customers/AddCustomerDialog"
import { CustomersTable } from "@/components/customers/CustomersTable"
import { fetchCustomers } from "@/lib/supabase/actions/customerActions"
import { useQuery } from "@tanstack/react-query"
import { Loading } from "@/components/ui/loading"
import { EmptyCustomersState } from "@/components/customers/EmptyCustomersState"

export default function CustomerManagement() {
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false)

  const handleAddCustomer = () => {
    setIsAddDialogOpen(true)
  }

  const { data: customerData, isLoading: isLoadingCustomers } = useQuery({
    queryKey: ["customers"],
    queryFn: fetchCustomers,
  })

  const customers = customerData?.data || []

  if (isLoadingCustomers) {
    return <Loading />
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex justify-between items-center">
          <CardTitle>Customers</CardTitle>
          <Button onClick={handleAddCustomer}>
            <PlusCircle className="mr-2" />
            Customer
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        {customers.length === 0 ? (
          <EmptyCustomersState handleAddCustomer={handleAddCustomer} />
        ) : (
          <CustomersTable customers={customers} />
        )}
      </CardContent>

      <AddCustomerDialog
        isOpen={isAddDialogOpen}
        onOpenChange={setIsAddDialogOpen}
      />
    </Card>
  )
}
