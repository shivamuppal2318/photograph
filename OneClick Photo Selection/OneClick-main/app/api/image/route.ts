import { createClient } from "@/lib/supabase/server"
import { NextRequest, NextResponse } from "next/server"

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams
  const storagePath = searchParams.get("path")
  const bucketName = searchParams.get("bucket") || "photos"

  if (!storagePath) {
    return NextResponse.json(
      { error: "Storage path is required" },
      { status: 400 }
    )
  }

  try {
    const client = await createClient()
    const { data, error } = await client.storage
      .from(bucketName)
      .createSignedUrl(storagePath, 3600, {
        download: false,
      })

    if (error) throw error
    if (!data?.signedUrl) {
      throw new Error("Failed to generate signed URL")
    }

    return NextResponse.redirect(data.signedUrl)
  } catch (error) {
    console.error("Error creating signed URL:", error)
    return NextResponse.json(
      { error: "Failed to generate signed URL" },
      { status: 500 }
    )
  }
}
