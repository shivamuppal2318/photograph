import { Button } from "@/components/ui/button"
import { UsersIcon, PlusCircle } from "lucide-react"

type EmptyCustomersStateProps = {
  handleAddCustomer: () => void
}

export function EmptyCustomersState({
  handleAddCustomer,
}: EmptyCustomersStateProps) {
  return (
    <div className="flex flex-col items-center justify-center py-10 text-center">
      <div className="mb-4 rounded-full bg-muted p-3">
        <UsersIcon className="h-10 w-10 text-muted-foreground" />
      </div>
      <h3 className="mb-2 text-lg font-semibold">No customers yet</h3>
      <p className="mb-6 max-w-md text-sm text-muted-foreground">
        You haven&apos;t added any customers to your account. Add your first
        customer to get started.
      </p>
      <Button onClick={handleAddCustomer}>
        <PlusCircle className="mr-2 h-4 w-4" />
        Add your first customer
      </Button>
    </div>
  )
}
