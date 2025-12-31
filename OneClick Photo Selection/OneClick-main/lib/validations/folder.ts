import * as z from "zod"
import { nameSchema } from "./common"

export const createFolderSchema = z.object({
  albumId: z.string().uuid("Invalid album ID"),
  name: nameSchema,
})

export const updateFolderSchema = z.object({
  folderId: z.string().uuid("Invalid folder ID"),
  name: nameSchema,
})

export const deleteFolderSchema = z.object({
  folderId: z.string().uuid("Invalid folder ID"),
})

export type CreateFolderInput = z.infer<typeof createFolderSchema>
export type UpdateFolderInput = z.infer<typeof updateFolderSchema>
export type DeleteFolderInput = z.infer<typeof deleteFolderSchema>
