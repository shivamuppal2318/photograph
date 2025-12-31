import {
  OneClickLinkRequest,
  UpdateLinkRequestInput,
} from "@/app/types/oneClickLick"
import { createClient } from "@/lib/supabase/client"

export async function fetchOneClickRequests() {
  try {
    const supabase = createClient()
    const { data, error } = await supabase
      .from("oneclick_requests_view")
      .select("*")

    if (error) {
      throw error
    }

    const oneClickRequests: OneClickLinkRequest[] = data.map((request) => ({
      id: request.id!,
      userId: request.user_id!,
      oneClickId: request.oneclick_id!,
      status: request.status!,
      createdAt: request.created_at!,
      updatedAt: request.updated_at!,
      userName: request.display_name!,
      userEmail: request.email!,
      userPhone: request.phone!,
    }))

    return {
      success: true,
      data: oneClickRequests,
    }
  } catch (error) {
    return {
      success: false,
      message:
        error instanceof Error ? error.message : "Failed to fetch requests",
    }
  }
}

export async function updateOneClickRequest(data: UpdateLinkRequestInput) {
  try {
    const supabase = createClient()
    const { error } = await supabase
      .from("oneclick_requests")
      .update({
        status: data.status,
      })
      .eq("id", data.requestId)

    if (error) {
      throw error
    }

    return {
      success: true,
      message: `Request ${data.status} successfully`,
    }
  } catch (error) {
    console.error(error)
    return {
      success: false,
      message:
        error instanceof Error ? error.message : "Failed to update request",
    }
  }
}

export interface CreateOneClickRequestInput {
  oneClickId: string
}

export async function createOneClickRequest(input: CreateOneClickRequestInput) {
  try {
    const supabase = createClient()
    const { error } = await supabase.from("oneclick_requests").insert({
      oneclick_id: input.oneClickId,
    })

    if (error) {
      throw new Error(error.message)
    }
    return {
      success: true,
      message: "OneClick link request created successfully",
    }
  } catch (error) {
    return {
      success: false,
      message:
        error instanceof Error ? error.message : "Failed to create request",
    }
  }
}

export async function fetchUserOneClickRequest() {
  try {
    const supabase = createClient()
    const { data, error } = await supabase
      .from("oneclick_requests_view")
      .select("*")
      .maybeSingle()

    if (error) {
      throw error
    }

    if (!data) {
      throw new Error("No data found")
    }

    const oneClickRequest: OneClickLinkRequest = {
      id: data.id!,
      userId: data.user_id!,
      oneClickId: data.oneclick_id!,
      status: data.status!,
      createdAt: data.created_at!,
      updatedAt: data.updated_at!,
      userName: data.display_name!,
      userEmail: data.email!,
      userPhone: data.phone!,
    }
    return {
      success: true,
      data: oneClickRequest,
    }
  } catch (error) {
    return {
      success: false,
      message:
        error instanceof Error ? error.message : "Failed to fetch request",
    }
  }
}
