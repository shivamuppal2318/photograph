import { createClient } from "@/lib/supabase/client"
import {
  verifyAlbumAccessSchema,
  type VerifyAlbumAccessInput,
} from "@/lib/validations/album-access"

export async function verifyAlbumAccess(input: VerifyAlbumAccessInput) {
  try {
    const validatedInput = verifyAlbumAccessSchema.parse(input)
    const { albumId, accessCode } = validatedInput

    const client = createClient()

    const { data: isVerified, error: verifyError } = await client.rpc(
      "verify_album_access",
      {
        p_album_id: albumId,
        p_access_code: accessCode,
      }
    )

    if (verifyError || !isVerified) {
      throw new Error("Invalid album access code")
    }
    return {
      success: true,
      message: "Album access granted",
    }
  } catch (error) {
    console.error("Error verifying album access:", error)
    return {
      success: false,
      message:
        error instanceof Error
          ? error.message
          : "Failed to verify album access",
    }
  }
}

export async function checkAlbumAccess(albumId: string) {
  try {
    const client = createClient()

    const { data: hasAccess, error: accessError } = await client.rpc(
      "has_album_access",
      {
        p_album_id: albumId,
      }
    )

    if (accessError) {
      throw accessError
    }

    return {
      success: true,
      data: {
        hasAccess,
      },
    }
  } catch (error) {
    console.error("Error checking album access:", error)
    return {
      success: false,
      message:
        error instanceof Error ? error.message : "Failed to check album access",
    }
  }
}
