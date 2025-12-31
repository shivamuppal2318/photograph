import * as z from "zod"

export const removeImageBackgroundSchema = z.object({
  file: z
    .instanceof(File, { message: "File is required" })
    .refine((file) => file.size > 0, "File cannot be empty")
    .refine((file) => file.type.startsWith("image/"), "File must be an image"),
})

export type RemoveImageBackgroundInput = z.infer<
  typeof removeImageBackgroundSchema
>
