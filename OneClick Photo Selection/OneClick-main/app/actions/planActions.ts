"use server"

import { createClient } from "@/lib/supabase/server"
import { createInstance } from "@/lib/razorpay/client"
import { Plan, PricingOption } from "@/app/types/plans"

/**
 * Fetches all subscription plans from the database
 * @returns Object containing success status and either plan data or error message
 */
export async function fetchPlans(): Promise<{
  success: boolean
  data?: Plan[]
  message?: string
}> {
  try {
    const client = await createClient()
    // Get plans data
    const { data: plansData, error: plansError } = await client
      .from("plans")
      .select("*")

    if (plansError) {
      throw new Error("Failed to fetch subscription plans")
    }
    // Map the database response to our frontend format
    const plans = plansData.map((plan) => ({
      id: plan.id,
      name: plan.name,
      maxAlbums: plan.max_albums,
      maxPhotosPerAlbum: plan.max_photos_per_album,
      albumValidity: plan.album_validity,
      maxStorage: plan.max_storage,
      maxFlipbooksPerAlbum: plan.max_flipbooks_per_album,
    }))

    return { success: true, data: plans }
  } catch (error) {
    console.error("Error in fetchPlans:", error)
    return {
      success: false,
      message:
        error instanceof Error
          ? error.message
          : "Failed to fetch subscription plans",
    }
  }
}

export async function fetchPricingOptions(): Promise<{
  success: boolean
  data?: PricingOption[]
  message?: string
}> {
  try {
    const client = await createClient()

    // Get pricing data
    const { data: pricingOptionsData, error: pricingError } = await client
      .from("pricing_options")
      .select("*")

    if (pricingError) {
      throw new Error("Failed to fetch plan pricing")
    }

    const pricingOptions = pricingOptionsData.map((option) => ({
      id: option.id,
      planId: option.plan_id,
      period: option.period,
      price: option.price,
      razorpayPlanId: option.razorpay_plan_id,
    }))

    // Sort pricing options - monthly first, then yearly, and by price within each period
    pricingOptions.sort((a, b) => {
      // First sort by period (monthly before yearly)
      if (a.period === "monthly" && b.period === "yearly") return -1
      if (a.period === "yearly" && b.period === "monthly") return 1
      // If periods are the same, sort by price
      const priceA = a.price ?? 0
      const priceB = b.price ?? 0
      return priceA - priceB
    })

    return { success: true, data: pricingOptions }
  } catch (error) {
    console.error("Error in fetchPlans:", error)
    return {
      success: false,
      message:
        error instanceof Error
          ? error.message
          : "Failed to fetch subscription plans",
    }
  }
}

/**
 * Updates a subscription plan's features in the database
 */
export async function updatePlanFeatures(data: {
  id: string
  name: string
  maxAlbums: number
  maxPhotosPerAlbum: number
  albumValidity: number
  maxStorage: number
  maxFlipbooksPerAlbum: number
}) {
  try {
    const client = await createClient()

    // Update the plan features
    const { error: planError } = await client
      .from("plans")
      .update({
        name: data.name,
        max_albums: data.maxAlbums,
        max_photos_per_album: data.maxPhotosPerAlbum,
        album_validity: data.albumValidity,
        max_storage: data.maxStorage,
        max_flipbooks_per_album: data.maxFlipbooksPerAlbum,
      })
      .eq("id", data.id)

    if (planError) {
      throw new Error(
        `Failed to update subscription plan: ${planError.message}`
      )
    }

    return { success: true, message: "Plan features updated successfully" }
  } catch (error) {
    console.error("Error in updatePlanFeatures:", error)
    return {
      success: false,
      message:
        error instanceof Error
          ? error.message
          : "Failed to update subscription plan features",
    }
  }
}

/**
 * Updates a plan pricing's Razorpay ID and fetches price from Razorpay
 * The price will be fetched from Razorpay when a plan ID is provided
 */
export async function linkRazorpayPlan(data: {
  priceOptionId: string
  razorpayPlanId: string
}) {
  try {
    const client = await createClient()
    const { data: pricingData, error: planPricingError } = await client
      .from("pricing_options")
      .select("*")
      .eq("id", data.priceOptionId)
      .single()

    if (planPricingError) {
      throw new Error("Failed to fetch plan pricing")
    }

    const razorpay = createInstance()
    const razorpayPlan = await razorpay.plans.fetch(data.razorpayPlanId)

    if (
      razorpayPlan.interval !== 1 ||
      pricingData.period !== razorpayPlan.period
    ) {
      throw new Error(
        "Razorpay plan interval doesn't match the selected billing period"
      )
    }

    const razorpayAmount = Number(razorpayPlan.item.amount) / 100
    if (isNaN(razorpayAmount)) {
      throw new Error("Invalid price value from Razorpay")
    }

    const { error: pricingError } = await client
      .from("pricing_options")
      .update({
        razorpay_plan_id: data.razorpayPlanId,
        price: razorpayAmount,
      })
      .eq("id", data.priceOptionId)

    if (pricingError) {
      throw new Error(`Failed to update plan pricing: ${pricingError.message}`)
    }

    return {
      success: true,
      message: "Razorpay plan linked successfully",
    }
  } catch (error) {
    console.error("Error in updatePlanDuration:", error)
    return {
      success: false,
      message:
        error instanceof Error ? error.message : "Failed to link Razorpay plan",
    }
  }
}
