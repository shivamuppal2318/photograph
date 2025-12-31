import { createClient } from "@/lib/supabase/client"
import { DashboardStats } from "@/app/types/dashboard"

export async function fetchDashboardStats() {
  try {
    const client = createClient()

    // Fetch all dashboard stats from the view in a single query
    const { data, error } = await client
      .from("dashboard_stats")
      .select("*")
      .single()

    if (error) throw error
    if (!data) throw new Error("No dashboard statistics available")

    // Create the response object with data from the view
    // Convert bytes to GB for storage
    const stats: DashboardStats = {
      totalUsers: data.total_users ?? 0,
      // Note: After the SQL migration runs, the view will include paid_subscriptions
      // TypeScript linter may show an error until the database types are regenerated
      paidSubscriptions: data.paid_subscriptions ?? 0,
      totalAlbums: data.total_albums ?? 0,
      revenue: data.revenue ?? 0,
      totalStorage: data.total_storage_used ?? 0,
      totalPhotos: data.total_photos ?? 0,
      totalSelectedPhotos: data.total_selected_photos ?? 0,
      totalFlipbooks: data.total_flipbooks ?? 0,
      totalCustomers: data.total_customers ?? 0,
      pendingOneClickRequests: data.pending_oneclick_requests ?? 0,
      usersByRole: {
        photographers: data.photographers_count ?? 0,
        labs: data.labs_count ?? 0,
      },
      subscriptionsByTier: {
        free: data.free_plan_count ?? 0,
        pro: data.pro_plan_count ?? 0,
        proPlus: data.pro_plus_plan_count ?? 0,
      },
    }

    return {
      success: true,
      data: stats,
    }
  } catch (error) {
    console.error("Error fetching dashboard stats:", error)
    return {
      success: false,
      message:
        error instanceof Error
          ? error.message
          : "Failed to fetch dashboard statistics",
    }
  }
}
