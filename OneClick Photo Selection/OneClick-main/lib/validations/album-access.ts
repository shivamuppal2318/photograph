import { z } from "zod"

/**
 * Validation schema for album access code verification
 */
export const verifyAlbumAccessSchema = z.object({
  albumId: z.string().uuid(),
  accessCode: z.string().min(4).max(6),
})

export type VerifyAlbumAccessInput = z.infer<typeof verifyAlbumAccessSchema>
