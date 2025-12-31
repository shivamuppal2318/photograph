import { createClient } from "@/lib/supabase/client"
import { Flipbook } from "@/app/types/flipbooks"
import {
  createFlipbookSchema,
  deleteFlipbookSchema,
  fetchFlipbookSchema,
  fetchFlipbooksSchema,
  type CreateFlipbookInput,
  type DeleteFlipbookInput,
  type FetchFlipbookInput,
  type FetchFlipbooksInput,
} from "@/lib/validations/flipbook"

export async function createFlipbook(data: CreateFlipbookInput) {
  try {
    const {
      success,
      error,
      data: validatedData,
    } = createFlipbookSchema.safeParse(data)

    if (!success) {
      throw new Error(error.errors[0].message)
    }

    const supabase = createClient()

    // Create flipbook record in database
    const { error: dbError, data: flipbook } = await supabase
      .from("flipbooks")
      .insert({
        name: validatedData.name,
        album_id: validatedData.albumId,
        storage_path: validatedData.file.storagePath,
        bucket_name: validatedData.file.bucketName,
        object_id: validatedData.file.objectId,
      })
      .select()
      .single()

    if (dbError) throw dbError

    return {
      success: true,
      message: "Flipbook created successfully",
      data: flipbook,
    }
  } catch (error) {
    console.error("Error creating flipbook:", error)
    return {
      success: false,
      message:
        error instanceof Error ? error.message : "Failed to create flipbook",
    }
  }
}

export async function deleteFlipbook(data: DeleteFlipbookInput) {
  try {
    const {
      success,
      error,
      data: validatedData,
    } = deleteFlipbookSchema.safeParse(data)

    if (!success) {
      throw new Error(error.errors[0].message)
    }

    const supabase = createClient()

    // Delete from database - storage object will be deleted via RLS/cascade
    const { error: dbError } = await supabase
      .from("flipbooks")
      .delete()
      .eq("id", validatedData.flipbookId)

    if (dbError) throw dbError

    return { success: true, message: "Flipbook deleted successfully" }
  } catch (error) {
    console.error("Error deleting flipbook:", error)
    return {
      success: false,
      message:
        error instanceof Error ? error.message : "Failed to delete flipbook",
    }
  }
}

export async function fetchFlipbook(data: FetchFlipbookInput) {
  try {
    const {
      success,
      error,
      data: validatedData,
    } = fetchFlipbookSchema.safeParse(data)

    if (!success) {
      throw new Error(error.errors[0].message)
    }

    const supabase = createClient()

    // Get flipbook data
    const { data: flipbook, error: fetchError } = await supabase
      .from("flipbooks_view")
      .select("*")
      .eq("id", validatedData.flipbookId)
      .single()

    if (fetchError) throw fetchError

    // Get signed URL for the PDF
    const { data: signedUrlData, error: signedUrlError } =
      await supabase.storage
        .from(flipbook.bucket_name!)
        .createSignedUrl(flipbook.storage_path!, 3600) // 1 hour expiry

    if (signedUrlError) throw signedUrlError

    return {
      id: flipbook.id!,
      name: flipbook.name!,
      albumId: flipbook.album_id!,
      albumName: flipbook.album_name!,
      storagePath: flipbook.storage_path!,
      bucketName: flipbook.bucket_name!,
      objectId: flipbook.object_id!,
      createdAt: flipbook.created_at!,
      storageUsed: flipbook.storage_used!,
      url: signedUrlData.signedUrl,
    }
  } catch (error) {
    console.error("Error fetching flipbook data:", error)
    throw error
  }
}

export async function fetchFlipbooks(data: FetchFlipbooksInput) {
  try {
    const {
      success,
      error,
      data: validatedData,
    } = fetchFlipbooksSchema.safeParse(data)

    if (!success) {
      throw new Error(error.errors[0].message)
    }

    const supabase = createClient()

    const { data: flipbookData, error: dbError } = await supabase
      .from("flipbooks_view")
      .select("*")
      .eq("album_id", validatedData.albumId)
      .order("created_at", { ascending: false })

    if (dbError) throw dbError
    if (!flipbookData) return []

    const flipbooks: Flipbook[] = flipbookData.map((flipbook) => ({
      id: flipbook.id!,
      name: flipbook.name!,
      albumId: flipbook.album_id!,
      albumName: flipbook.album_name!,
      storagePath: flipbook.storage_path!,
      bucketName: flipbook.bucket_name!,
      objectId: flipbook.object_id!,
      createdAt: flipbook.created_at!,
      storageUsed: flipbook.storage_used!,
    }))
    return flipbooks
  } catch (error) {
    console.error("Error fetching album flipbooks:", error)
    throw error
  }
}

export async function updateFlipbook({
  flipbookId,
  name,
}: {
  flipbookId: string
  name: string
}) {
  try {
    if (!flipbookId || !name.trim()) {
      throw new Error("Flipbook ID and name are required")
    }
    const supabase = createClient()
    const { error } = await supabase
      .from("flipbooks")
      .update({ name })
      .eq("id", flipbookId)
    if (error) throw error
    return { success: true, message: "Flipbook renamed successfully" }
  } catch (error) {
    console.error("Error renaming flipbook:", error)
    return {
      success: false,
      message:
        error instanceof Error ? error.message : "Failed to rename flipbook",
    }
  }
}
