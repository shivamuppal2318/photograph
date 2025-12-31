import { createClient } from "@/lib/supabase/client"
import type {
  CreateAlbumInput,
  UpdateAlbumInput,
} from "@/lib/validations/album"
import { createAlbumSchema, updateAlbumSchema } from "@/lib/validations/album"
import type { TablesUpdate } from "@/app/types/database"
import { AlbumData } from "@/app/types/albums"
import { SelectionStatus } from "@/app/types/albums"

// Data fetching functions
export async function fetchAlbums() {
  try {
    const client = createClient()

    // Fetch albums from the comprehensive view
    const { data: albums, error: albumsError } = await client
      .from("albums_view")
      .select("*")
      .order("created_at", { ascending: false })

    if (albumsError) throw albumsError
    if (!albums) return { success: true, data: [] }

    const albumsData: AlbumData[] = await Promise.all(
      albums.map(async (album) => {
        let coverImageUrl = ""
        if (album.cover_image_bucket && album.cover_image_path) {
          const { data: signedUrlData } = await client.storage
            .from(album.cover_image_bucket)
            .createSignedUrl(album.cover_image_path, 3600)
          coverImageUrl = signedUrlData?.signedUrl || ""
        }
        return {
          id: album.id!,
          name: album.name!,
          customer: album.customer_name || "",
          customerId: album.customer_id!,
          coverImageUrl: coverImageUrl,
          createdAt: album.created_at!,
          deletionDate: album.deletion_date!,
          downloadEnabled: album.download_enabled!,
          selectionEnabled: album.selection_enabled!,
          selectionStatus: album.selection_status as SelectionStatus,
          accessCode: album.access_code!,
          photosCount: album.photos_count || 0,
          selectedPhotosCount: album.selected_photos_count || 0,
          folderCount: album.folders_count || 0,
          storageUsed: album.storage_used || 0,
          flipbookCount: album.flipbooks_count || 0,
          maxPhotos: album.max_photos || 0,
          maxFlipbooks: album.max_flipbooks || 0,
        }
      })
    )

    return {
      success: true,
      data: albumsData,
    }
  } catch (error) {
    console.error("Error fetching albums:", error)
    return {
      success: false,
      message:
        error instanceof Error ? error.message : "Failed to fetch albums",
    }
  }
}

export async function fetchAlbumById(albumId: string) {
  try {
    const client = createClient()

    // Fetch album from the comprehensive view
    const { data: album, error: albumError } = await client
      .from("albums_view")
      .select("*")
      .eq("id", albumId)
      .single()

    if (albumError) throw albumError
    if (!album) throw new Error("Album not found")

    let coverImageUrl = ""
    if (album.cover_image_bucket && album.cover_image_path) {
      const { data: signedUrlData } = await client.storage
        .from(album.cover_image_bucket)
        .createSignedUrl(album.cover_image_path, 3600)
      coverImageUrl = signedUrlData?.signedUrl || ""
    }

    const albumData: AlbumData = {
      id: album.id!,
      name: album.name!,
      customer: album.customer_name || "",
      customerId: album.customer_id!,
      coverImageUrl: coverImageUrl,
      createdAt: album.created_at!,
      deletionDate: album.deletion_date!,
      downloadEnabled: album.download_enabled!,
      selectionEnabled: album.selection_enabled!,
      selectionStatus: album.selection_status as SelectionStatus,
      accessCode: album.access_code!,
      photosCount: album.photos_count || 0,
      selectedPhotosCount: album.selected_photos_count || 0,
      folderCount: album.folders_count || 0,
      storageUsed: album.storage_used || 0,
      flipbookCount: album.flipbooks_count || 0,
      maxPhotos: album.max_photos || 0,
      maxFlipbooks: album.max_flipbooks || 0,
    }

    return {
      success: true,
      data: albumData,
    }
  } catch (error) {
    console.error("Error fetching album:", error)
    return {
      success: false,
      message: error instanceof Error ? error.message : "Failed to fetch album",
    }
  }
}

// Album actions
export async function createAlbum(data: CreateAlbumInput) {
  try {
    // Validate and parse input data
    const {
      success,
      error,
      data: validatedData,
    } = createAlbumSchema.safeParse(data)
    if (!success) {
      throw new Error(error.errors[0].message)
    }

    const client = createClient()

    const { error: albumError, data: newAlbum } = await client
      .from("albums")
      .insert({
        name: validatedData.name,
        customer_id: validatedData.customerId,
      })
      .select()
      .single()

    if (albumError) throw albumError

    return {
      success: true,
      message: "Album created successfully",
      data: newAlbum,
    }
  } catch (error) {
    console.error("Error creating album:", error)
    return {
      success: false,
      message:
        error instanceof Error ? error.message : "Failed to create album",
    }
  }
}

export async function updateAlbum(data: UpdateAlbumInput) {
  try {
    // Validate and parse input data
    const {
      success,
      error,
      data: validatedData,
    } = updateAlbumSchema.safeParse(data)
    if (!success) {
      throw new Error(error.errors[0].message)
    }

    const client = createClient()

    // Create a DB update object with only the fields that were provided, converting camelCase to snake_case
    const dbUpdateData: TablesUpdate<"albums"> = {}

    // Map the camelCase fields to their snake_case equivalents
    if (validatedData.name !== undefined) {
      dbUpdateData.name = validatedData.name
    }

    if (validatedData.downloadEnabled !== undefined) {
      dbUpdateData.download_enabled = validatedData.downloadEnabled
    }

    if (validatedData.selectionEnabled !== undefined) {
      dbUpdateData.selection_enabled = validatedData.selectionEnabled
      if (validatedData.selectionEnabled) {
        dbUpdateData.selection_status = "pending"
      }
    }

    // Only proceed with update if there are fields to update
    if (Object.keys(dbUpdateData).length === 0) {
      return {
        success: false,
        message: "No fields provided for update",
      }
    }

    const { error: updateError } = await client
      .from("albums")
      .update(dbUpdateData)
      .eq("id", validatedData.id)

    if (updateError) {
      throw updateError
    }

    return {
      success: true,
      message: "Album updated successfully",
    }
  } catch (error) {
    console.error("Error updating album:", error)
    return {
      success: false,
      message:
        error instanceof Error ? error.message : "Failed to update album",
    }
  }
}

export async function deleteAlbum(albumId: string) {
  try {
    const client = createClient()

    const { error: deleteError } = await client
      .from("albums")
      .delete()
      .eq("id", albumId)

    if (deleteError) {
      throw deleteError
    }

    return { success: true, message: "Album deleted successfully" }
  } catch (error) {
    console.error("Error deleting album:", error)

    return {
      success: false,
      message:
        error instanceof Error ? error.message : "Failed to delete album",
    }
  }
}

/**
 * Updates an album's selection status to 'complete'
 */
export async function markAlbumSelectionComplete(albumId: string) {
  try {
    const client = createClient()

    // Update the album with the new selection status
    const { error } = await client
      .from("albums")
      .update({ selection_status: "complete", selection_enabled: false })
      .eq("id", albumId)

    if (error) throw error

    return {
      success: true,
      message: "Album selection marked as complete",
    }
  } catch (error) {
    console.error("Error marking album selection complete:", error)
    return {
      success: false,
      message: "Failed to mark album selection as complete",
    }
  }
}

export async function fetchSelectedPhotoNames(albumId: string) {
  try {
    const client = createClient()

    // Use a single query with JOIN to fetch all selected photos with their folder names
    const { data: selectedPhotos, error: photosError } = await client
      .from("photos")
      .select("filename, folder:folders(id, name)")
      .eq("folder.album_id", albumId)
      .not("folder", "is", null)
      .eq("selected", true)
      .order("folder(name)", { ascending: true })
      .order("filename", { ascending: true })

    if (photosError) throw photosError
    if (!selectedPhotos || selectedPhotos.length === 0) {
      return {
        success: true,
        data: [],
      }
    }

    // Group photos by folder
    const photosByFolder = selectedPhotos.reduce(
      (
        acc: Record<string, { folderName: string; photos: string[] }>,
        photo
      ) => {
        const folderId = photo.folder.id
        if (!acc[folderId]) {
          acc[folderId] = {
            folderName: photo.folder.name,
            photos: [],
          }
        }
        acc[folderId].photos.push(photo.filename)
        return acc
      },
      {}
    )

    return {
      success: true,
      data: photosByFolder,
    }
  } catch (error) {
    console.error("Error fetching selected photo names:", error)
    return {
      success: false,
      message:
        error instanceof Error
          ? error.message
          : "Failed to fetch selected photo names",
    }
  }
}
