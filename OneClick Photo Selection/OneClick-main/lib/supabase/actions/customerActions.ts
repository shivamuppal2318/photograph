import { createClient } from "@/lib/supabase/client"
import {
  createCustomerSchema,
  updateCustomerSchema,
} from "@/lib/validations/customer"
import type {
  CreateCustomerInput,
  UpdateCustomerInput,
} from "@/lib/validations/customer"
import { Customer } from "@/app/types/customers"

export async function createCustomer(data: CreateCustomerInput) {
  try {
    // Validate and parse input data
    const {
      success,
      error,
      data: validatedData,
    } = createCustomerSchema.safeParse(data)
    if (!success) {
      throw new Error(error.errors[0].message)
    }

    const client = createClient()

    const { error: customerError } = await client.from("customers").insert({
      name: validatedData.name,
      email: validatedData.email,
      phone: validatedData.phone,
    })

    if (customerError) throw new Error(customerError.message)

    return {
      success: true,
      message: "Customer created successfully",
    }
  } catch (error) {
    let errorMessage = "Failed to create customer"
    if (
      error instanceof Error &&
      error.message.includes(
        `duplicate key value violates unique constraint "customers_owner_id_phone_unique"`
      )
    ) {
      errorMessage = "Customer with this phone number already exists"
    } else if (
      error instanceof Error &&
      error.message.includes(
        `duplicate key value violates unique constraint "customers_owner_id_email_unique"`
      )
    ) {
      errorMessage = "Customer with this email already exists"
    } else if (error instanceof Error) {
      errorMessage = error.message
    }

    return {
      success: false,
      message: errorMessage,
    }
  }
}

export async function updateCustomer(data: UpdateCustomerInput) {
  try {
    // Validate and parse input data
    const {
      success,
      error,
      data: validatedData,
    } = updateCustomerSchema.safeParse(data)
    if (!success) {
      throw new Error(error.errors[0].message)
    }

    const client = createClient()

    const { error: updateError } = await client
      .from("customers")
      .update({
        name: validatedData.name,
        email: validatedData.email,
        phone: validatedData.phone,
      })
      .eq("id", validatedData.id)

    if (updateError) throw updateError

    return { success: true, message: "Customer updated successfully" }
  } catch (error) {
    return {
      success: false,
      message:
        error instanceof Error ? error.message : "Failed to update customer",
    }
  }
}

export async function deleteCustomer(customerId: string) {
  try {
    const client = createClient()

    const { error: deleteError } = await client
      .from("customers")
      .delete()
      .eq("id", customerId)

    if (deleteError) throw deleteError
    return { success: true, message: "Customer deleted successfully" }
  } catch (error) {
    console.error(error)
    return {
      success: false,
      message:
        error instanceof Error ? error.message : "Failed to delete customer",
    }
  }
}

export async function fetchCustomers() {
  try {
    const client = createClient()

    // Fetch customers from the comprehensive view
    const { data: customers, error: customersError } = await client
      .from("customers_view")
      .select("*")
      .order("name", { ascending: true })

    if (customersError) throw customersError
    if (!customers) return { success: true, data: [] }

    const customersData: Customer[] = customers.map((customer) => {
      return {
        id: customer.id!,
        name: customer.name!,
        email: customer.email!,
        phone: customer.phone!,
        albums: customer.albums_count || 0,
        foldersCount: customer.folders_count || 0,
        photosCount: customer.photos_count || 0,
        selectedPhotosCount: customer.selected_photos_count || 0,
        storageUsed: customer.storage_used || 0,
      }
    })

    return {
      success: true,
      data: customersData,
    }
  } catch (error) {
    console.error("Error fetching customers:", error)
    return {
      success: false,
      message:
        error instanceof Error ? error.message : "Failed to fetch customers",
    }
  }
}
