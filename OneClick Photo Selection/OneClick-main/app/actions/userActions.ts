"use server"

import { DeleteUserInput } from "@/app/types/actions"
import { createAdminClient } from "@/lib/supabase/adminClient"
import { createClient } from "@/lib/supabase/server"
import { createUserSchema, updateUserSchema } from "@/lib/validations/user"
import type { CreateUserInput, UpdateUserInput } from "@/lib/validations/user"

export async function updateUser(data: UpdateUserInput) {
  try {
    // Validate and parse input data
    const {
      success,
      error,
      data: validatedData,
    } = updateUserSchema.safeParse(data)
    if (!success) {
      throw new Error(error.errors[0].message)
    }

    const client = await createClient()
    const { data: isAuthorized, error: isAuthorizedError } = await client.rpc(
      "authorize",
      { required_permission: "update:users" }
    )
    if (isAuthorizedError) throw isAuthorizedError
    if (!isAuthorized) throw new Error("Unauthorized")

    const adminClient = await createAdminClient()

    const { error: updateError } = await adminClient.auth.admin.updateUserById(
      validatedData.userId,
      {
        phone: validatedData.phone,
        user_metadata: {
          display_name: validatedData.displayName,
          email: validatedData.email,
          user_role: validatedData.role,
        },
      }
    )
    if (updateError) throw updateError

    return { success: true, message: "User updated successfully" }
  } catch (error) {
    console.error("Error updating user:", error)
    return {
      success: false,
      message: error instanceof Error ? error.message : "Failed to update user",
    }
  }
}

export async function deleteUser(data: DeleteUserInput) {
  try {
    const client = await createClient()
    const { data: isAuthorized, error: isAuthorizedError } = await client.rpc(
      "authorize",
      { required_permission: "delete:users" }
    )
    if (isAuthorizedError) throw isAuthorizedError
    if (!isAuthorized) throw new Error("Unauthorized")

    const adminClient = await createAdminClient()

    const { error: deleteError } = await adminClient.auth.admin.deleteUser(
      data.userId
    )
    if (deleteError) throw deleteError

    return { success: true, message: "User deleted successfully" }
  } catch (error) {
    return {
      success: false,
      message: error instanceof Error ? error.message : "Failed to delete user",
    }
  }
}

export async function createUser(data: CreateUserInput) {
  try {
    const {
      success,
      error,
      data: validatedData,
    } = createUserSchema.safeParse(data)
    if (!success) {
      throw new Error(error.errors[0].message)
    }

    const client = await createClient()
    const { data: isAuthorized, error: isAuthorizedError } = await client.rpc(
      "authorize",
      { required_permission: "create:users" }
    )
    if (isAuthorizedError) throw isAuthorizedError
    if (!isAuthorized) throw new Error("Unauthorized")

    const adminClient = await createAdminClient()

    const { data: userData, error: createUserError } =
      await adminClient.auth.admin.createUser({
        phone: validatedData.phone,
        password: validatedData.password,
        phone_confirm: true,
        user_metadata: {
          display_name: validatedData.displayName,
          email: validatedData.email,
          user_role: validatedData.role,
        },
      })
    if (createUserError) throw createUserError
    if (!userData.user) throw new Error("Failed to create user")

    return { success: true, message: "User created successfully" }
  } catch (error) {
    return {
      success: false,
      message: error instanceof Error ? error.message : "Failed to create user",
    }
  }
}
