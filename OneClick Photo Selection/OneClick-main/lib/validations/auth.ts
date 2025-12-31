import * as z from "zod"
import {
  emailSchema,
  nameSchema,
  passwordSchema,
  phoneSchema,
  withPasswordConfirmation,
} from "./common"

export const signupSchema = withPasswordConfirmation(
  z.object({
    studioName: nameSchema,
    email: emailSchema,
    phone: phoneSchema,
    password: passwordSchema,
    role: z.enum(["photographer", "lab"], {
      required_error: "Please select a role",
    }),
    acceptedPolicies: z.boolean().refine((val) => val === true, {
      message: "You must accept the terms and conditions",
    }),
  })
)

export type SignupFormData = z.infer<typeof signupSchema>

export const passwordResetSchema = z.object({
  phone: phoneSchema,
})

export type PasswordResetInput = z.infer<typeof passwordResetSchema>

export const passwordUpdateSchema = withPasswordConfirmation(
  z.object({
    password: passwordSchema,
  })
)

export type PasswordUpdateInput = z.infer<typeof passwordUpdateSchema>
