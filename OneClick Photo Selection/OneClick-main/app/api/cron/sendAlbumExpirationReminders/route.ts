import { sendEmail } from "@/lib/notifications/email/sendEmail"
import { createAdminClient } from "@/lib/supabase/adminClient"
import { format } from "date-fns"
import { NextResponse } from "next/server"
import { renderAlbumExpirationEmail } from "@/lib/notifications/email/templates/renderAlbumExpirationEmail"

export async function GET() {
  try {
    const supabase = await createAdminClient()
    const now = new Date()

    const fiveDaysFromNow = new Date(now)
    fiveDaysFromNow.setDate(now.getDate() + 5)
    const fiveDayDate = fiveDaysFromNow.toISOString().split("T")[0]

    const { data: firstReminderAlbums, error: firstReminderError } =
      await supabase
        .from("albums_view")
        .select("*")
        .filter("deletion_date", "gte", `${fiveDayDate}T00:00:00.000Z`)
        .filter("deletion_date", "lt", `${fiveDayDate}T23:59:59.999Z`)

    if (firstReminderError) {
      throw firstReminderError
    }

    const oneDayFromNow = new Date(now)
    oneDayFromNow.setDate(now.getDate() + 1)
    const oneDayDate = oneDayFromNow.toISOString().split("T")[0]

    const { data: finalReminderAlbums, error: finalReminderError } =
      await supabase
        .from("albums_view")
        .select("*")
        .filter("deletion_date", "gte", `${oneDayDate}T00:00:00.000Z`)
        .filter("deletion_date", "lt", `${oneDayDate}T23:59:59.999Z`)

    if (finalReminderError) {
      throw finalReminderError
    }

    const reminders = []
    for (const album of firstReminderAlbums) {
      reminders.push({
        album,
        reminderNumber: 1,
      })
    }
    for (const album of finalReminderAlbums) {
      reminders.push({
        album,
        reminderNumber: 2,
      })
    }

    for (const reminder of reminders) {
      const album = reminder.album
      const daysRemaining = reminder.reminderNumber === 1 ? 5 : 1

      const emailHtml = renderAlbumExpirationEmail({
        customerName: album.customer_name!,
        albumName: album.name!,
        daysRemaining,
        createdAt: format(album.created_at!, "pp"),
        expiryDate: format(album.deletion_date!, "pp"),
      })

      await sendEmail({
        to: album.owner_email!,
        subject: `Your album ${album.name} will expire in ${daysRemaining} ${
          daysRemaining === 1 ? "day" : "days"
        }`,
        html: emailHtml,
      })

      const { error: insertError } = await supabase
        .from("album_expiry_reminders")
        .insert({
          album_id: album.id!,
          reminder_number: reminder.reminderNumber,
        })

      if (insertError) {
        console.error(
          `Error recording reminder for album ${album.id}:`,
          insertError
        )
      }
    }

    return NextResponse.json({
      success: true,
    })
  } catch (error) {
    console.error("Error in sendAlbumExpirationReminders:", error)
    return NextResponse.json(
      {
        success: false,
        error:
          error instanceof Error ? error.message : "Unknown error occurred",
      },
      { status: 500 }
    )
  }
}
