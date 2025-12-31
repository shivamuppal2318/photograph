import * as z from "zod"
import { emailSchema, nameSchema, passwordSchema, phoneSchema } from "./common"

export const createUserSchema = z.object({
  displayName: nameSchema,
  email: emailSchema,
  phone: phoneSchema,
  role: z.enum(["photographer", "lab", "admin"], {
    required_error: "Role is required",
    invalid_type_error: "Invalid role selected",
  }),
  password: passwordSchema,
  oneClickId: z.string().optional(),
})

export const updateUserSchema = createUserSchema
  .omit({ password: true, oneClickId: true })
  .extend({
    userId: z.string().uuid("Invalid user ID"),
  })

export const updateProfileSchema = z.object({
  displayName: nameSchema,
  email: emailSchema,
})

export const updatePhoneSchema = z.object({
  phone: phoneSchema,
})

export type CreateUserInput = z.infer<typeof createUserSchema>
export type UpdateUserInput = z.infer<typeof updateUserSchema>
export type UpdateProfileInput = z.infer<typeof updateProfileSchema>
export type UpdatePhoneInput = z.infer<typeof updatePhoneSchema>
