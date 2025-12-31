import {
  AlbumDeletionReminder,
  SubscriptionExpiryReminder,
} from "@/app/types/reminders"
import { createClient } from "@/lib/supabase/client"

export async function fetchDeletionReminders() {
  try {
    const supabase = createClient()

    // Get reminders with a simple query first
    const { data: reminderData, error } = await supabase
      .from("album_expiry_reminders")
      .select(`*, album:albums_view(*)`, { count: "exact" })
      .order("created_at", { ascending: false })

    if (error) {
      throw error
    }

    // Transform the data to match the DeletionReminder interface
    const reminders: AlbumDeletionReminder[] = reminderData.map((reminder) => ({
      id: reminder.id,
      albumId: reminder.album_id,
      albumName: reminder.album.name!,
      ownerName: reminder.album.owner_name!,
      client: reminder.album.customer_name!,
      reminderNumber: reminder.reminder_number,
      albumExpiryDate: reminder.album.deletion_date!,
      createdAt: reminder.created_at,
    }))

    return {
      success: true,
      data: reminders,
    }
  } catch (error) {
    console.error("Error in fetchDeletionReminders:", error)
    return { success: false }
  }
}

export async function fetchSubscriptionExpiryReminders() {
  try {
    const supabase = createClient()

    // Get reminders with a simple query first
    const { data: reminderData, error } = await supabase
      .from("subscription_expiry_reminders")
      .select(`*, subscription:subscriptions_view(*)`, { count: "exact" })
      .order("created_at", { ascending: false })

    if (error) {
      throw error
    }

    // Transform the data to match the DeletionReminder interface
    const reminders: SubscriptionExpiryReminder[] = reminderData.map(
      (reminder) => ({
        id: reminder.id,
        userId: reminder.subscription.user_id!,
        userName: reminder.subscription.user_name!,
        planName: reminder.subscription.plan_name!,
        reminderNumber: reminder.reminder_number,
        planExpiryDate: reminder.subscription.end_date!,
        createdAt: reminder.created_at,
      })
    )

    return {
      success: true,
      data: reminders,
    }
  } catch (error) {
    console.error("Error in fetchDeletionReminders:", error)
    return { success: false }
  }
}
