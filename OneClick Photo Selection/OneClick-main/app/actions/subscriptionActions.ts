"use server"

import type { Subscription } from "@/app/types/subscription"
import { createInstance } from "@/lib/razorpay/client"
import { createAdminClient } from "@/lib/supabase/adminClient"
import { createClient } from "@/lib/supabase/server"
import { validateWebhookSignature } from "razorpay/dist/utils/razorpay-utils"

export async function fetchSubscription() {
  try {
    const client = await createClient()
    const { data: subscriptionData, error: subscriptionError } = await client
      .from("subscriptions_view")
      .select("*")
      .single()

    if (subscriptionError) {
      throw subscriptionError
    }

    const userSubscription: Subscription = {
      id: subscriptionData.id!,
      userId: subscriptionData.user_id!,
      hasScheduledDowngrade: subscriptionData.has_scheduled_downgrade!,
      downgradePricingOptionId: subscriptionData.downgrade_pricing_option_id!,
      currentPeriodStart: subscriptionData.current_period_start!,
      currentPeriodEnd: subscriptionData.current_period_end!,
      pricingOptionId: subscriptionData.pricing_option_id!,
      price: subscriptionData.price!,
      period: subscriptionData.period!,
      planId: subscriptionData.plan_id!,
      razorpayPlanId: subscriptionData.razorpay_plan_id!,
      planName: subscriptionData.plan_name!,
      maxAlbums: subscriptionData.max_albums!,
      maxPhotosPerAlbum: subscriptionData.max_photos_per_album!,
      albumValidity: subscriptionData.album_validity!,
      maxStorage: subscriptionData.max_storage!,
      maxFlipbooksPerAlbum: subscriptionData.max_flipbooks_per_album!,
    }

    // Fetch downgrade plan details if there's a scheduled downgrade
    if (
      userSubscription.hasScheduledDowngrade &&
      userSubscription.downgradePricingOptionId
    ) {
      const { data: pricingOption } = await client
        .from("pricing_options")
        .select("*, plan:plans(*)")
        .eq("id", userSubscription.downgradePricingOptionId)
        .single()

      if (pricingOption && pricingOption.plan) {
        userSubscription.downgradePlan = {
          planName: pricingOption.plan.name,
          features: {
            maxAlbums: pricingOption.plan.max_albums,
            maxPhotosPerAlbum: pricingOption.plan.max_photos_per_album,
            albumValidity: pricingOption.plan.album_validity,
            maxStorage: pricingOption.plan.max_storage,
            maxFlipbooksPerAlbum: pricingOption.plan.max_flipbooks_per_album,
          },
        }
      }
    }

    return {
      success: true,
      data: userSubscription,
    }
  } catch (error) {
    return {
      success: false,
      message:
        error instanceof Error
          ? error.message
          : "Failed to get subscription details",
    }
  }
}

export async function updateSubscriptionPlan(pricingOptionId: string) {
  try {
    const client = await createClient()

    const { data: pricingOption, error: pricingOptionError } = await client
      .from("pricing_options")
      .select("*, plan:plans(*)")
      .eq("id", pricingOptionId)
      .single()
    if (pricingOptionError) {
      throw pricingOptionError
    }

    const {
      data: { user },
    } = await client.auth.getUser()
    if (!user) {
      throw new Error("User not authenticated")
    }

    const { data: subscription, error: subscriptionError } = await client
      .from("subscriptions_view")
      .select("*")
      .eq("user_id", user.id)
      .single()
    if (subscriptionError) {
      throw subscriptionError
    }

    if (pricingOption.plan.tier === subscription.plan_tier) {
      throw new Error("Cannot change to the same plan")
    }

    const razorpay = createInstance()

    // Upgrade case - moving to a higher tier plan
    if (pricingOption.plan.tier > subscription.plan_tier!) {
      if (!pricingOption.razorpay_plan_id) {
        throw new Error("Invalid Razorpay plan ID for this pricing option")
      }
      const rzpSubscription = await razorpay.subscriptions.create({
        plan_id: pricingOption.razorpay_plan_id,
        total_count: pricingOption.period === "monthly" ? 120 : 10,
        customer_notify: 0,
        notes: {
          user_id: user.id,
          pricing_option_id: pricingOptionId,
          previous_subscription_id: subscription.razorpay_subscription_id,
        },
      })

      return {
        success: true,
        data: {
          newRazorpaySubscriptionCreated: true,
          razorpaySubscriptionId: rzpSubscription.id,
        },
      }
    }
    // Downgrade case - moving to a lower tier plan
    else {
      // Get user's current usage statistics from profiles_view
      if (subscription.has_scheduled_downgrade) {
        throw new Error(
          "Cannot downgrade plan. Another downgrade is already scheduled."
        )
      }

      const { data: profile, error: profileError } = await client
        .from("profiles_view")
        .select("albums_count, photos_count, storage_used, flipbooks_count")
        .eq("user_id", user.id)
        .single()

      if (profileError) {
        throw profileError
      }

      // Check if the current usage exceeds the limits of the new plan
      if (
        profile.albums_count! > pricingOption.plan.max_albums ||
        profile.photos_count! >
          pricingOption.plan.max_photos_per_album *
            pricingOption.plan.max_albums! ||
        profile.flipbooks_count! >
          pricingOption.plan.max_flipbooks_per_album *
            pricingOption.plan.max_albums! ||
        profile.storage_used! >
          pricingOption.plan.max_storage * 1024 * 1024 * 1024
      ) {
        throw new Error(
          "Cannot downgrade plan. Current usage exceeds the limits of the selected plan."
        )
      }

      if (pricingOption.price && pricingOption.price > 0) {
        if (!pricingOption.razorpay_plan_id) {
          throw new Error("Invalid Razorpay plan ID for this pricing option")
        }
        if (!subscription.razorpay_subscription_id) {
          throw new Error("Current subscription could not be found")
        }
        const existingRazorpaySubscription = await razorpay.subscriptions.fetch(
          subscription.razorpay_subscription_id
        )
        if (!existingRazorpaySubscription.current_end) {
          throw new Error("New subscription start date could not be determined")
        }
        const rzpSubscription = await razorpay.subscriptions.create({
          plan_id: pricingOption.razorpay_plan_id,
          total_count: pricingOption.period === "monthly" ? 120 : 10,
          customer_notify: 0,
          start_at: existingRazorpaySubscription.current_end,
          notes: {
            user_id: user.id,
            pricing_option_id: pricingOptionId,
            previous_subscription_id: subscription.razorpay_subscription_id,
          },
        })

        return {
          success: true,
          data: {
            newRazorpaySubscriptionCreated: true,
            razorpaySubscriptionId: rzpSubscription.id,
          },
        }
      }

      await razorpay.subscriptions.cancel(
        subscription.razorpay_subscription_id!,
        true
      )
      // Update database to reflect the scheduled downgrade
      const adminClient = await createAdminClient()
      const { error: updateError } = await adminClient
        .from("subscriptions")
        .update({
          downgrade_pricing_option_id: pricingOptionId,
          downgrade_razorpay_subscription_id: null,
          has_scheduled_downgrade: true,
          end_date: subscription.current_period_end,
        })
        .eq("user_id", user.id)

      if (updateError) {
        throw new Error(
          "Failed to update subscription record: " + updateError.message
        )
      }

      return {
        success: true,
        message:
          "Subscription downgrade scheduled for the end of the current billing period",
      }
    }
  } catch (error) {
    console.error(error)
    return {
      success: false,
      message:
        error instanceof Error
          ? error.message
          : "Failed to process subscription update",
    }
  }
}

interface VerifyPaymentParams {
  razorpayPaymentId: string
  razorpaySignature: string
  razorpaySubscriptionId: string
}

export async function verifySubscriptionPayment(params: VerifyPaymentParams) {
  try {
    const { razorpayPaymentId, razorpaySignature, razorpaySubscriptionId } =
      params

    const rzpSecret = process.env.RZP_KEY_SECRET
    if (!rzpSecret) {
      throw new Error("Razorpay secret not found")
    }

    const isValid = validateWebhookSignature(
      `${razorpayPaymentId}|${razorpaySubscriptionId}`,
      razorpaySignature,
      rzpSecret
    )
    if (!isValid) throw new Error("Invalid payment signature")

    const supabase = await createClient()

    // Get authenticated user
    const {
      data: { user },
    } = await supabase.auth.getUser()
    if (!user) {
      throw new Error("User not authenticated")
    }

    const razorpay = createInstance()
    const subscription = await razorpay.subscriptions.fetch(
      razorpaySubscriptionId
    )
    if (!subscription) {
      throw new Error("Invalid subscription")
    }

    // Get pricing option from Razorpay plan ID
    const { data: pricingOption, error: pricingOptionError } = await supabase
      .from("pricing_options")
      .select("*, plan:plans(*)")
      .eq("razorpay_plan_id", subscription.plan_id)
      .single()

    if (pricingOptionError) {
      throw pricingOptionError
    }

    const { data: currentSubscription, error: currentSubscriptionError } =
      await supabase
        .from("subscriptions_view") // Use the view instead which has plan_tier
        .select("*")
        .eq("user_id", user.id)
        .single()

    if (currentSubscriptionError) {
      throw new Error(
        `Failed to fetch current subscription: ${currentSubscriptionError.message}`
      )
    }

    const adminClient = await createAdminClient()
    const isUpgrade =
      pricingOption.plan.tier > (currentSubscription.plan_tier || 0)

    if (isUpgrade) {
      const startDate = new Date()
      const currentPeriodStart = new Date()

      const periodInMilliseconds =
        pricingOption.period === "monthly"
          ? 30 * 24 * 60 * 60 * 1000 // 30 days in milliseconds
          : 365 * 24 * 60 * 60 * 1000 // 365 days in milliseconds

      const currentPeriodEnd = new Date(
        currentPeriodStart.getTime() + periodInMilliseconds
      )

      const totalPeriods = subscription.total_count
      const endDate = new Date(
        startDate.getTime() + periodInMilliseconds * totalPeriods
      )

      const { error: updateError } = await adminClient
        .from("subscriptions")
        .update({
          pricing_option_id: pricingOption.id,
          razorpay_subscription_id: razorpaySubscriptionId,
          start_date: startDate.toISOString(),
          end_date: endDate.toISOString(),
          current_period_start: currentPeriodStart.toISOString(),
          current_period_end: currentPeriodEnd.toISOString(),
          has_scheduled_downgrade: false,
          downgrade_pricing_option_id: null,
          downgrade_razorpay_subscription_id: null,
        })
        .eq("user_id", user.id)

      if (updateError) {
        throw new Error(updateError.message)
      }
    } else {
      const { error: updateError } = await adminClient
        .from("subscriptions")
        .update({
          downgrade_pricing_option_id: pricingOption.id,
          downgrade_razorpay_subscription_id: razorpaySubscriptionId,
          has_scheduled_downgrade: true,
          end_date: currentSubscription.current_period_end,
        })
        .eq("user_id", user.id)

      if (updateError) {
        throw new Error(updateError.message)
      }
    }

    if (
      currentSubscription.razorpay_subscription_id &&
      currentSubscription.razorpay_subscription_id !== razorpaySubscriptionId
    ) {
      try {
        await razorpay.subscriptions.cancel(
          currentSubscription.razorpay_subscription_id,
          !isUpgrade
        )
        if (currentSubscription.downgrade_razorpay_subscription_id) {
          await razorpay.subscriptions.cancel(
            currentSubscription.downgrade_razorpay_subscription_id,
            true
          )
        }
      } catch (error) {
        console.error("Failed to cancel previous subscription:", error)
      }
    }
    return {
      success: true,
      message: isUpgrade
        ? "Subscription updated successfully"
        : "Subscription downgrade scheduled for the end of the current billing period",
    }
  } catch (error) {
    console.error("Payment verification error:", error)
    return {
      success: false,
      message:
        error instanceof Error
          ? error.message
          : "Failed to verify payment and update subscription",
    }
  }
}

export async function getSubscriptions() {
  try {
    const client = await createClient()
    const { data: subscriptionsData, error } = await client
      .from("subscriptions_view")
      .select("*")
      .order("created_at", { ascending: false })

    if (error) {
      throw new Error(error.message)
    }

    const subscriptions: Subscription[] = subscriptionsData.map(
      (subscription) => {
        return {
          id: subscription.id || "",
          userId: subscription.user_id || "",
          hasScheduledDowngrade: subscription.has_scheduled_downgrade || false,
          downgradePricingOptionId:
            subscription.downgrade_pricing_option_id || "",
          currentPeriodStart: subscription.current_period_start || "",
          currentPeriodEnd: subscription.current_period_end || "",
          pricingOptionId: subscription.pricing_option_id || "",
          price: subscription.price || 0,
          period: subscription.period || "",
          planId: subscription.plan_id || "",
          razorpayPlanId: subscription.razorpay_plan_id || "",
          planName: subscription.plan_name || "",
          maxAlbums: subscription.max_albums || 0,
          maxPhotosPerAlbum: subscription.max_photos_per_album || 0,
          albumValidity: subscription.album_validity || 0,
          maxStorage: subscription.max_storage || 0,
          maxFlipbooksPerAlbum: subscription.max_flipbooks_per_album || 0,
          // Additional fields for admin UI display
          userDisplayName: subscription.user_name!,
          startDate: subscription.start_date,
          endDate: subscription.end_date,
          razorpaySubscriptionId: subscription.razorpay_subscription_id,
        }
      }
    )

    return {
      success: true,
      data: subscriptions,
    }
  } catch (error) {
    console.error("Failed to fetch subscriptions:", error)
    return {
      success: false,
    }
  }
}

interface AdminUpdateSubscriptionParams {
  subscriptionId: string
  pricingOptionId: string
  endDate: string
}

export async function adminUpdateSubscription(
  params: AdminUpdateSubscriptionParams
) {
  try {
    const { subscriptionId, pricingOptionId, endDate } = params
    const client = await createClient()

    // Check if subscription exists
    const { error: subscriptionError } = await client
      .from("subscriptions")
      .select("id")
      .eq("id", subscriptionId)
      .single()

    if (subscriptionError) {
      throw subscriptionError
    }

    // Get pricing option details
    const { error: pricingOptionError } = await client
      .from("pricing_options")
      .select("period")
      .eq("id", pricingOptionId)
      .single()

    if (pricingOptionError) {
      throw pricingOptionError
    }

    // Calculate start date
    const startDate = new Date()

    // Validate end date
    const selectedEndDate = new Date(endDate)
    if (selectedEndDate <= startDate) {
      throw new Error("End date must be in the future")
    }

    // Directly update the subscription record
    const { error: updateError } = await client
      .from("subscriptions")
      .update({
        pricing_option_id: pricingOptionId,
        razorpay_subscription_id: null,
        start_date: startDate.toISOString(),
        end_date: selectedEndDate.toISOString(),
        current_period_start: null,
        current_period_end: null,
        has_scheduled_downgrade: false,
        downgrade_pricing_option_id: null,
        downgrade_razorpay_subscription_id: null,
      })
      .eq("id", subscriptionId)

    if (updateError) {
      throw new Error(`Failed to update subscription: ${updateError.message}`)
    }

    return {
      success: true,
      message: "Subscription updated successfully",
    }
  } catch (error) {
    console.error("Admin subscription update error:", error)
    return {
      success: false,
      message:
        error instanceof Error
          ? error.message
          : "Failed to update subscription",
    }
  }
}
