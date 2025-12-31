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
import { Button } from "@/components/ui/button"
import { Eye } from "lucide-react"
import Link from "next/link"
import { format } from "date-fns"
import { fetchDeletionReminders } from "@/lib/supabase/actions/reminderActions"
import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import { Loading } from "@/components/ui/loading"

export default function AlbumRemindersPage() {
  const { data: remindersData, isLoading } = useQuery({
    queryKey: ["deletionReminders"],
    queryFn: fetchDeletionReminders,
  })

  const reminders = remindersData?.data

  if (isLoading) return <Loading />

  if (!reminders || reminders.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Album Deletion Reminders</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col items-center justify-center py-10 text-center">
          <p className="text-muted-foreground mb-2">
            No album deletion reminders found
          </p>
          <p className="text-sm text-muted-foreground">
            Reminders will appear here when photographers receive album deletion
            notifications
          </p>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Album Deletion Reminders</CardTitle>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Album</TableHead>
              <TableHead>Photographer</TableHead>
              <TableHead>Reminder</TableHead>
              <TableHead>Sent At</TableHead>
              <TableHead>Album Expiry</TableHead>
              <TableHead>Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {reminders.map((reminder) => (
              <TableRow key={reminder.id}>
                <TableCell>{reminder.albumName}</TableCell>
                <TableCell>{reminder.ownerName}</TableCell>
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
                  {format(new Date(reminder.albumExpiryDate), "PPpp")}
                </TableCell>
                <TableCell>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Button variant="ghost" size="icon" asChild>
                        <Link href={`/admin/albums/${reminder.albumId}`}>
                          <Eye className="h-4 w-4" />
                        </Link>
                      </Button>
                    </TooltipTrigger>
                    <TooltipContent>
                      <p>View Album</p>
                    </TooltipContent>
                  </Tooltip>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  )
}
