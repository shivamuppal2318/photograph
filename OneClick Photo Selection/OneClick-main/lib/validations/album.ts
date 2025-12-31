import * as z from "zod"
import { nameSchema } from "./common"

export const createAlbumSchema = z.object({
  name: nameSchema,
  customerId: z.string().uuid("Invalid customer ID"),
})

export const updateAlbumSchema = z.object({
  id: z.string().uuid("Invalid album ID"),
  name: nameSchema.optional(),
  downloadEnabled: z.boolean().optional(),
  selectionEnabled: z.boolean().optional(),
})

export type CreateAlbumInput = z.infer<typeof createAlbumSchema>
export type UpdateAlbumInput = z.infer<typeof updateAlbumSchema>
