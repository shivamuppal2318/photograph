import * as z from "zod"
import { nameSchema, uploadedFileSchema } from "./common"

export const createFlipbookSchema = z.object({
  name: nameSchema,
  albumId: z.string().uuid("Invalid album ID"),
  file: uploadedFileSchema,
})

export const deleteFlipbookSchema = z.object({
  flipbookId: z.string().uuid("Invalid flipbook ID"),
})

export const fetchFlipbookSchema = z.object({
  flipbookId: z.string().uuid("Invalid flipbook ID"),
})

export const fetchFlipbooksSchema = z.object({
  albumId: z.string().uuid("Invalid album ID"),
})

export type CreateFlipbookInput = z.infer<typeof createFlipbookSchema>
export type DeleteFlipbookInput = z.infer<typeof deleteFlipbookSchema>
export type FetchFlipbookInput = z.infer<typeof fetchFlipbookSchema>
export type FetchFlipbooksInput = z.infer<typeof fetchFlipbooksSchema>
