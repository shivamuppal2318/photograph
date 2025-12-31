"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Button } from "@/components/ui/button"
import { getSubscriptions } from "@/app/actions/subscriptionActions"
import { useQuery } from "@tanstack/react-query"
import { Pencil } from "lucide-react"
import { Loading } from "@/components/ui/loading"
import { format } from "date-fns"
import { useState } from "react"
import { EditSubscriptionDialog } from "@/components/subscription/EditSubscriptionDialog"
import type { Subscription } from "@/app/types/subscription"
import { formatMoney } from "@/lib/utils"

export default function SubscriptionsPage() {
  const { data: subscriptionsData, isLoading } = useQuery({
    queryKey: ["subscriptions"],
    queryFn: getSubscriptions,
  })
  const subscriptions = subscriptionsData?.data || []

  const [selectedSubscription, setSelectedSubscription] =
    useState<Subscription | null>(null)
  const [open, setOpen] = useState(false)

  if (isLoading) {
    return <Loading />
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex justify-between items-center">
          <CardTitle>Subscriptions</CardTitle>
          <div></div>
        </div>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>User</TableHead>
              <TableHead>Plan</TableHead>
              <TableHead>Price</TableHead>
              <TableHead>Period</TableHead>
              <TableHead>Start Date</TableHead>
              <TableHead>End Date</TableHead>
              <TableHead>Current Start</TableHead>
              <TableHead>Current End</TableHead>
              <TableHead>Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {subscriptions.map((subscription: Subscription) => (
              <TableRow key={subscription.id}>
                <TableCell>{subscription.userDisplayName}</TableCell>
                <TableCell>{subscription.planName}</TableCell>
                <TableCell>
                  {typeof subscription.price === "number" &&
                  subscription.price > 0
                    ? formatMoney(subscription.price)
                    : "Free"}
                </TableCell>
                <TableCell>{subscription.period || "N/A"}</TableCell>
                <TableCell>
                  {subscription.startDate
                    ? format(subscription.startDate, "dd/MM/yyyy")
                    : "N/A"}
                </TableCell>
                <TableCell>
                  {subscription.endDate
                    ? format(subscription.endDate, "dd/MM/yyyy")
                    : "N/A"}
                </TableCell>
                <TableCell>
                  {subscription.currentPeriodStart
                    ? format(subscription.currentPeriodStart, "dd/MM/yyyy")
                    : "N/A"}
                </TableCell>
                <TableCell>
                  {subscription.currentPeriodEnd
                    ? format(subscription.currentPeriodEnd, "dd/MM/yyyy")
                    : "N/A"}
                </TableCell>
                <TableCell>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => {
                      setSelectedSubscription(subscription)
                      setOpen(true)
                    }}
                  >
                    <Pencil className="h-4 w-4" />
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>

        {selectedSubscription && (
          <EditSubscriptionDialog
            subscription={selectedSubscription}
            open={open}
            onOpenChange={setOpen}
          />
        )}
      </CardContent>
    </Card>
  )
}
