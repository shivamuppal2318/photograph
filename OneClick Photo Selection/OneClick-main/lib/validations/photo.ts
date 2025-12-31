import * as z from "zod"
import { uploadedFileSchema } from "./common"

export const photoUploadSchema = z.object({
  photos: z.array(uploadedFileSchema).min(1, "At least one photo is required"),
  folderId: z.string().uuid("Invalid folder ID"),
})

export const photoIdsSchema = z.object({
  photoIds: z
    .array(z.string().uuid("Invalid photo ID"))
    .min(1, "At least one photo ID is required"),
})

export const fetchPhotosSchema = z.object({
  folderId: z.string().uuid("Invalid folder ID"),
})

export type PhotoUploadInput = z.infer<typeof photoUploadSchema>
export type PhotoIdsInput = z.infer<typeof photoIdsSchema>
export type FetchPhotosInput = z.infer<typeof fetchPhotosSchema>
