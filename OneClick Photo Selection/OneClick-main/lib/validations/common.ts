import * as z from "zod"
import { isValidE164 } from "./phone"

/**
 * Common name validation used across schemas
 */
export const nameSchema = z
  .string()
  .min(2, "Name must be at least 2 characters")
  .max(50, "Name must be less than 50 characters")

/**
 * Common email validation used across schemas
 */
export const emailSchema = z
  .string()
  .email("Please enter a valid email address")

/**
 * Common phone validation used across schemas
 */
export const phoneSchema = z.string().refine(isValidE164, {
  message: "Please enter a valid phone number",
})

/**
 * Common password validation used across schemas
 */
export const passwordSchema = z
  .string()
  .min(8, "Password must be at least 8 characters")
  .regex(/[A-Z]/, "Password must contain at least one uppercase letter")
  .regex(/[a-z]/, "Password must contain at least one lowercase letter")
  .regex(/[0-9]/, "Password must contain at least one number")
  .regex(/[^A-Za-z0-9]/, "Password must contain at least one special character")

/**
 * Common schema for uploaded file metadata
 */
export const uploadedFileSchema = z.object({
  filename: z.string().min(1, "Filename is required"),
  storagePath: z.string().min(1, "Storage path is required"),
  bucketName: z.string().optional().default("media"),
  objectId: z.string().uuid("Invalid object ID"),
  createdAt: z.date().optional(),
})

export type UploadedFile = z.infer<typeof uploadedFileSchema>

/**
 * Password confirmation validation helper
 * @param schema The schema to extend with password confirmation
 * @returns A schema with password confirmation validation
 */
export const withPasswordConfirmation = <T extends z.ZodRawShape>(
  schema: z.ZodObject<T>
) => {
  return schema
    .extend({
      confirmPassword: z.string(),
    })
    .refine((data) => data.password === data.confirmPassword, {
      message: "Passwords do not match",
      path: ["confirmPassword"],
    })
}
