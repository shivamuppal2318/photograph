import { sendEmail } from "@/lib/notifications/email/sendEmail"
import { createAdminClient } from "@/lib/supabase/adminClient"
import { NextResponse } from "next/server"
import { renderSubscriptionExpirationEmail } from "@/lib/notifications/email/templates/renderSubscriptionExpirationEmail"

export async function GET() {
  try {
    const supabase = await createAdminClient()
    const now = new Date()

    const fiveDaysFromNow = new Date(now)
    fiveDaysFromNow.setDate(now.getDate() + 5)
    const fiveDayDate = fiveDaysFromNow.toISOString().split("T")[0]
    const { data: firstReminderSubscriptions, error: firstReminderError } =
      await supabase
        .from("subscriptions_view")
        .select("*")
        .filter("end_date", "gte", `${fiveDayDate}T00:00:00.000Z`)
        .filter("end_date", "lt", `${fiveDayDate}T23:59:59.999Z`)

    if (firstReminderError) {
      throw firstReminderError
    }

    const oneDayFromNow = new Date(now)
    oneDayFromNow.setDate(now.getDate() + 1)
    const oneDayDate = oneDayFromNow.toISOString().split("T")[0]

    const { data: finalReminderSubscriptions, error: finalReminderError } =
      await supabase
        .from("subscriptions_view")
        .select("*")
        .filter("end_date", "gte", `${oneDayDate}T00:00:00.000Z`)
        .filter("end_date", "lt", `${oneDayDate}T23:59:59.999Z`)

    if (finalReminderError) {
      throw finalReminderError
    }

    const reminders = []
    for (const subscription of firstReminderSubscriptions) {
      reminders.push({
        subscription,
        reminderNumber: 1,
      })
    }
    for (const subscription of finalReminderSubscriptions) {
      reminders.push({
        subscription,
        reminderNumber: 2,
      })
    }

    for (const reminder of reminders) {
      const subscription = reminder.subscription
      const daysRemaining = reminder.reminderNumber === 1 ? 5 : 1

      const emailHtml = renderSubscriptionExpirationEmail({
        userName: subscription.user_name!,
        daysRemaining,
        subscriptionEndDate: new Date(
          subscription.end_date!
        ).toLocaleDateString(),
      })

      await sendEmail({
        to: subscription.user_email!,
        subject: `Your subscription will expire in ${daysRemaining} ${
          daysRemaining === 1 ? "day" : "days"
        }`,
        html: emailHtml,
      })

      const { error: insertError } = await supabase
        .from("subscription_expiry_reminders")
        .insert({
          subscription_id: subscription.id!,
          reminder_number: reminder.reminderNumber!,
        })

      if (insertError) {
        console.error(
          `Error recording reminder for subscription ${subscription.id}:`,
          insertError
        )
      }
    }

    return NextResponse.json({
      success: true,
      firstReminders: (firstReminderSubscriptions || []).length,
      finalReminders: (finalReminderSubscriptions || []).length,
    })
  } catch (error) {
    console.error(
      "Unexpected error in sendSubscriptionExpirationReminders API route:",
      error
    )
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
