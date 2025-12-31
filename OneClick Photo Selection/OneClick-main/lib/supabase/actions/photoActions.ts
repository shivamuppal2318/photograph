import { createClient } from "@/lib/supabase/client"
import { Photo } from "@/app/types/photos"
import {
  PhotoUploadInput,
  PhotoIdsInput,
  photoUploadSchema,
  photoIdsSchema,
  fetchPhotosSchema,
  FetchPhotosInput,
} from "@/lib/validations/photo"

export async function fetchPhotos(fetchPhotosInput: FetchPhotosInput) {
  try {
    const {
      success,
      error,
      data: validatedData,
    } = fetchPhotosSchema.safeParse(fetchPhotosInput)

    if (!success) {
      throw new Error(error.errors[0].message)
    }

    const client = createClient()

    const { data: photos, error: dbError } = await client
      .from("photos_view")
      .select("*")
      .eq("folder_id", validatedData.folderId)
      .order("created_at")

    if (dbError) throw dbError
    if (!photos) throw new Error("Error fetching photos")

    // Map photos without generating signed URLs
    const photosData: Photo[] = photos.map((photo) => ({
      id: photo.id!,
      selected: photo.selected!,
      filename: photo.filename!,
      url: `/api/image?path=${encodeURIComponent(photo.storage_path!)}&bucket=${encodeURIComponent(photo.bucket_name!)}`,
      storagePath: photo.storage_path!,
      bucketName: photo.bucket_name!,
      folderId: photo.folder_id!,
      createdAt: photo.created_at!,
    }))

    return {
      success: true,
      data: photosData,
    }
  } catch (error) {
    console.error("Error fetching photos:", error)
    return {
      success: false,
      message:
        error instanceof Error ? error.message : "Failed to fetch photos",
    }
  }
}

export async function uploadPhotos(data: PhotoUploadInput) {
  try {
    const {
      success,
      error,
      data: validatedData,
    } = photoUploadSchema.safeParse(data)

    if (!success) {
      throw new Error(error.errors[0].message)
    }

    const client = createClient()
    const { photos, folderId } = validatedData

    const { error: dbError } = await client.from("photos").insert(
      photos.map((photo) => ({
        folder_id: folderId,
        filename: photo.filename,
        storage_path: photo.storagePath,
        bucket_name: photo.bucketName,
        object_id: photo.objectId,
        created_at: new Date(photo.createdAt || "").toISOString(),
      }))
    )

    if (dbError) throw dbError

    return {
      success: true,
      message: `Successfully uploaded ${photos.length} photos`,
    }
  } catch (error) {
    console.error("Error uploading photos:", error)
    return {
      success: false,
      message:
        error instanceof Error ? error.message : "Failed to upload photos",
    }
  }
}

export async function deletePhotos(data: PhotoIdsInput) {
  try {
    const {
      success,
      error,
      data: validatedData,
    } = photoIdsSchema.safeParse(data)

    if (!success) {
      throw new Error(error.errors[0].message)
    }

    const client = createClient()
    const { photoIds } = validatedData

    const { error: deleteError } = await client
      .from("photos")
      .delete()
      .in("id", photoIds)

    if (deleteError) throw deleteError

    return {
      success: true,
      message: "Photos deleted successfully",
    }
  } catch (error) {
    return {
      success: false,
      message:
        error instanceof Error ? error.message : "Failed to delete photos",
    }
  }
}

export async function addPhotosForPrint(data: PhotoIdsInput) {
  try {
    const {
      success,
      error,
      data: validatedData,
    } = photoIdsSchema.safeParse(data)

    if (!success) {
      throw new Error(error.errors[0].message)
    }

    const client = createClient()
    const { photoIds } = validatedData

    const { error: dbError } = await client
      .from("photos")
      .update({ selected: true })
      .in("id", photoIds)

    if (dbError) throw dbError

    return {
      success: true,
      message: "Photos added to selection successfully",
    }
  } catch (error) {
    return {
      success: false,
      message:
        error instanceof Error
          ? error.message
          : "Failed to add photos for print",
    }
  }
}

export async function removePhotosFromPrint(data: PhotoIdsInput) {
  try {
    const {
      success,
      error,
      data: validatedData,
    } = photoIdsSchema.safeParse(data)

    if (!success) {
      throw new Error(error.errors[0].message)
    }

    const client = createClient()
    const { photoIds } = validatedData

    const { error: dbError } = await client
      .from("photos")
      .update({ selected: false })
      .in("id", photoIds)

    if (dbError) throw dbError

    return {
      success: true,
      message: "Photos removed from selection successfully",
    }
  } catch (error) {
    return {
      success: false,
      message:
        error instanceof Error
          ? error.message
          : "Failed to remove photos from print",
    }
  }
}
