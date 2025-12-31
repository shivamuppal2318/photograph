import { createAdminClient } from "@/lib/supabase/adminClient"
import { NextResponse } from "next/server"

export async function GET() {
  try {
    const supabase = await createAdminClient()

    const { data, error } = await supabase.rpc("clean_expired_subscriptions")
    console.log({ data, error })

    if (error) {
      console.error("Error calling clean_expired_subscriptions RPC:", error)
      return NextResponse.json(
        { success: false, error: "Failed to clean up expired subscriptions" },
        { status: 500 }
      )
    }

    return NextResponse.json(data)
  } catch (error) {
    console.error("Unexpected error in cleanSubscriptions API route:", error)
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
