"use client"

import { useQuery } from "@tanstack/react-query"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { format } from "date-fns"
import { fetchSubscriptionExpiryReminders } from "@/lib/supabase/actions/reminderActions"
import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"
import { Loading } from "@/components/ui/loading"
export default function SubscriptionExpiryRemindersPage() {
  const { data: remindersData, isLoading } = useQuery({
    queryKey: ["subscriptionExpiryReminders"],
    queryFn: fetchSubscriptionExpiryReminders,
  })

  const reminders = remindersData?.data

  if (isLoading) return <Loading />

  if (!reminders || reminders.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Subscription Expiry Reminders</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col items-center justify-center py-10 text-center">
          <p className="text-muted-foreground mb-2">
            No subscription expiry reminders found
          </p>
          <p className="text-sm text-muted-foreground">
            Reminders will appear here when users receive subscription expiry
            notifications
          </p>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Plan Expiry Reminders</CardTitle>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>User</TableHead>
              <TableHead>Plan</TableHead>
              <TableHead>Reminder</TableHead>
              <TableHead>Sent At</TableHead>
              <TableHead>Plan Expiry</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {reminders.map((reminder) => (
              <TableRow key={reminder.id}>
                <TableCell>{reminder.userName}</TableCell>
                <TableCell>{reminder.planName}</TableCell>
                <TableCell>
                  <Badge
                    variant="outline"
                    className={cn(
                      "w-fit",
                      reminder.reminderNumber === 1
                        ? "border-yellow-500 text-yellow-500"
                        : "border-red-500 text-red-500"
                    )}
                  >
                    {reminder.reminderNumber === 1
                      ? "First Reminder"
                      : "Final Reminder"}
                  </Badge>
                </TableCell>
                <TableCell>
                  {format(new Date(reminder.createdAt), "PPpp")}
                </TableCell>
                <TableCell>
                  {format(new Date(reminder.planExpiryDate), "PPpp")}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  )
}
