import * as z from "zod"
import { emailSchema, nameSchema, phoneSchema } from "./common"

export const createCustomerSchema = z.object({
  name: nameSchema,
  email: emailSchema,
  phone: phoneSchema,
})

export const updateCustomerSchema = createCustomerSchema.extend({
  id: z.string().uuid("Invalid customer ID"),
})

export type CreateCustomerInput = z.infer<typeof createCustomerSchema>
export type UpdateCustomerInput = z.infer<typeof updateCustomerSchema>
