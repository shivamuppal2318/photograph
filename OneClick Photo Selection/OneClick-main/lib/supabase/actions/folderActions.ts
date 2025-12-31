import { createClient } from "@/lib/supabase/client"
import { Folder } from "@/app/types/folders"

import {
  createFolderSchema,
  updateFolderSchema,
  deleteFolderSchema,
  type CreateFolderInput,
  type UpdateFolderInput,
  type DeleteFolderInput,
} from "@/lib/validations/folder"

export async function fetchFolders(albumId: string) {
  try {
    const client = createClient()

    // Fetch folders from the comprehensive view
    const { data: folders, error: foldersError } = await client
      .from("folders_view")
      .select("*")
      .eq("album_id", albumId)
      .order("id", { ascending: false })

    if (foldersError) throw foldersError
    if (!folders) throw new Error("Error fetching folders")

    const foldersData: Folder[] = folders.map((folder) => ({
      id: folder.id!,
      name: folder.name!,
      albumId: folder.album_id!,
      albumName: folder.album_name!,
      albumDate: folder.album_created_at!,
      photosCount: folder.photos_count || 0,
      selectedPhotosCount: folder.selected_photos_count || 0,
      storageUsed: folder.storage_used || 0,
    }))

    return {
      success: true,
      data: foldersData,
    }
  } catch (error) {
    console.error("Error fetching folders:", error)
    return {
      success: false,
      message:
        error instanceof Error ? error.message : "Failed to fetch folders",
    }
  }
}

export async function fetchFolderData(folderId: string) {
  try {
    const client = createClient()

    // Get folder details from the comprehensive view
    const { data: folder, error: folderError } = await client
      .from("folders_view")
      .select("*")
      .eq("id", folderId)
      .single()

    if (folderError) throw folderError
    if (!folder) throw new Error("Folder not found")

    const folderData: Folder = {
      id: folder.id!,
      name: folder.name!,
      albumId: folder.album_id!,
      albumName: folder.album_name!,
      albumDate: folder.album_created_at!,
      photosCount: folder.photos_count || 0,
      selectedPhotosCount: folder.selected_photos_count || 0,
      storageUsed: folder.storage_used || 0,
    }

    return {
      success: true,
      data: folderData,
    }
  } catch (error) {
    console.error("Error fetching folder data:", error)
    return {
      success: false,
      message:
        error instanceof Error ? error.message : "Failed to fetch folder data",
    }
  }
}

export async function createFolder(input: CreateFolderInput) {
  try {
    // Validate input
    const {
      success: validationSuccess,
      error: validationError,
      data: validatedData,
    } = createFolderSchema.safeParse(input)
    if (!validationSuccess) {
      throw new Error(validationError.errors[0].message)
    }

    const client = createClient()

    const { error: folderError, data: newFolder } = await client
      .from("folders")
      .insert({
        name: validatedData.name,
        album_id: validatedData.albumId,
      })
      .select()
      .single()

    if (folderError) throw folderError

    return {
      success: true,
      message: "Folder created successfully",
      data: newFolder,
    }
  } catch (error) {
    console.error("Error creating folder:", error)
    return {
      success: false,
      message:
        error instanceof Error ? error.message : "Failed to create folder",
    }
  }
}

export async function deleteFolder(input: DeleteFolderInput) {
  try {
    // Validate input
    const {
      success: validationSuccess,
      error: validationError,
      data: validatedData,
    } = deleteFolderSchema.safeParse(input)
    if (!validationSuccess) {
      throw new Error(validationError.errors[0].message)
    }

    const client = createClient()

    const { error: deleteError } = await client
      .from("folders")
      .delete()
      .eq("id", validatedData.folderId)

    if (deleteError) throw deleteError

    return {
      success: true,
      message: "Folder deleted successfully",
    }
  } catch (error) {
    console.error("Error deleting folder:", error)
    return {
      success: false,
      message:
        error instanceof Error ? error.message : "Failed to delete folder",
    }
  }
}

export async function updateFolder(input: UpdateFolderInput) {
  try {
    // Validate input
    const {
      success: validationSuccess,
      error: validationError,
      data: validatedData,
    } = updateFolderSchema.safeParse(input)
    if (!validationSuccess) {
      throw new Error(validationError.errors[0].message)
    }

    const client = createClient()

    const { error: updateError } = await client
      .from("folders")
      .update({ name: validatedData.name })
      .eq("id", validatedData.folderId)

    if (updateError) throw updateError

    return {
      success: true,
      message: "Folder updated successfully",
    }
  } catch (error) {
    console.error("Error updating folder:", error)
    return {
      success: false,
      message:
        error instanceof Error ? error.message : "Failed to update folder",
    }
  }
}
