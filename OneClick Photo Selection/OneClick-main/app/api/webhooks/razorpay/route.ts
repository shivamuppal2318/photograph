import { createInstance } from "@/lib/razorpay/client"
import { createAdminClient } from "@/lib/supabase/adminClient"
import { validateWebhookSignature } from "razorpay/dist/utils/razorpay-utils"
import { RazorpayWebhookPayload } from "@/app/types/razorpay"

async function handleSubscriptionActivated(
  webhookData: RazorpayWebhookPayload
) {
  const subscription = webhookData.payload.subscription.entity
  if (!subscription || !subscription.notes?.user_id) {
    throw new Error("Invalid subscription payload or missing user_id")
  }

  const userId = subscription.notes.user_id
  const rzpSubscriptionId = subscription.id

  const razorpay = createInstance()
  const adminClient = await createAdminClient()

  // Get pricing option from Razorpay plan ID
  const { data: pricingOption, error: pricingOptionError } = await adminClient
    .from("pricing_options")
    .select("*, plan:plans(*)")
    .eq("razorpay_plan_id", subscription.plan_id)
    .single()

  if (pricingOptionError) {
    throw pricingOptionError
  }

  const { data: userSubscription, error: subscriptionError } = await adminClient
    .from("subscriptions")
    .select("razorpay_subscription_id")
    .eq("user_id", userId)
    .single()
  if (subscriptionError) {
    throw subscriptionError
  }

  if (userSubscription.razorpay_subscription_id === rzpSubscriptionId) {
    return
  }
  const startDate = new Date(subscription.start_at * 1000)
  const periodInMilliseconds =
    pricingOption.period === "monthly"
      ? 30 * 24 * 60 * 60 * 1000
      : 365 * 24 * 60 * 60 * 1000
  const endDate = new Date(startDate.getTime() + periodInMilliseconds)
  const currentPeriodStart = new Date(subscription.current_start * 1000)
  const currentPeriodEnd = new Date(subscription.current_end * 1000)
  // Update user's subscription in database
  const { error: updateError } = await adminClient
    .from("subscriptions")
    .update({
      pricing_option_id: pricingOption.id,
      razorpay_subscription_id: rzpSubscriptionId,
      has_scheduled_downgrade: false,
      downgrade_pricing_option_id: null,
      start_date: startDate.toISOString(),
      end_date: endDate.toISOString(),
      current_period_start: currentPeriodStart.toISOString(),
      current_period_end: currentPeriodEnd.toISOString(),
    })
    .eq("user_id", userId)

  if (updateError) {
    throw updateError
  }

  // Cancel previous subscription if exists
  if (subscription.notes.previous_subscription_id) {
    try {
      await razorpay.subscriptions.cancel(
        String(subscription.notes.previous_subscription_id),
        true
      )
    } catch (error) {
      console.error("Failed to cancel previous subscription:", error)
      // Don't throw error here - we still want to return success for the main operation
    }
  }
}

async function handleSubscriptionStopped(webhookData: RazorpayWebhookPayload) {
  const subscription = webhookData.payload.subscription.entity

  // Ensure subscription exists and has user_id in notes
  if (!subscription || !subscription.notes?.user_id) {
    throw new Error("Invalid subscription payload or missing user_id")
  }

  const userId = subscription.notes.user_id
  const rzpSubscriptionId = subscription.id

  const adminClient = await createAdminClient()

  // Check if this is the user's current subscription
  const { data: userSubscription, error: subscriptionError } = await adminClient
    .from("subscriptions")
    .select("razorpay_subscription_id")
    .eq("user_id", userId)
    .single()

  if (subscriptionError) {
    throw subscriptionError
  }

  // If the cancelled subscription is not the current one, nothing to do
  if (userSubscription.razorpay_subscription_id !== rzpSubscriptionId) {
    return
  }

  // Get free pricing option
  const { data: freePricingOption, error: pricingOptionError } =
    await adminClient
      .from("pricing_options")
      .select("id")
      .eq("price", 0)
      .single()

  if (pricingOptionError || !freePricingOption) {
    throw new Error("Failed to find free pricing option")
  }

  // Update user's subscription to free plan
  const { error: updateError } = await adminClient
    .from("subscriptions")
    .update({
      pricing_option_id: freePricingOption.id,
      razorpay_subscription_id: null,
      has_scheduled_downgrade: false,
      downgrade_pricing_option_id: null,
    })
    .eq("user_id", userId)

  if (updateError) {
    throw updateError
  }
}

async function handleSubscriptionCharged(webhookData: RazorpayWebhookPayload) {
  const subscription = webhookData.payload.subscription.entity

  // Ensure subscription exists and has user_id in notes
  if (!subscription || !subscription.notes?.user_id) {
    throw new Error("Invalid subscription payload or missing user_id")
  }

  const rzpSubscriptionId = subscription.id

  // Extract current period start and end dates
  const currentPeriodStart = new Date(subscription.current_start * 1000)
  const currentPeriodEnd = new Date(subscription.current_end * 1000)

  if (!currentPeriodStart || !currentPeriodEnd) {
    throw new Error("Missing period start or end dates in subscription payload")
  }

  const adminClient = await createAdminClient()

  // Update only the current period dates in the subscription
  const { error: updateError } = await adminClient
    .from("subscriptions")
    .update({
      current_period_start: currentPeriodStart.toISOString(),
      current_period_end: currentPeriodEnd.toISOString(),
    })
    .eq("razorpay_subscription_id", rzpSubscriptionId)

  if (updateError) {
    throw updateError
  }
}

export async function POST(request: Request) {
  try {
    const signature = request.headers.get("x-razorpay-signature")
    if (!signature) {
      return new Response(null, { status: 401 })
    }

    // Get the raw body as text for signature verification
    const rawBody = await request.text()

    // Verify webhook signature
    const rzpSecret = process.env.RZP_WEBHOOK_SECRET
    if (!rzpSecret) {
      console.error("Razorpay webhook secret not found")
      return new Response(null, { status: 500 })
    }

    const isValid = validateWebhookSignature(rawBody, signature, rzpSecret)
    if (!isValid) {
      return new Response(null, { status: 401 })
    }

    // Parse the body as JSON
    const webhookData = JSON.parse(rawBody) as RazorpayWebhookPayload

    if (!webhookData || !webhookData.event) {
      return new Response(null, { status: 400 })
    }
    // Handle different webhook events
    switch (webhookData.event) {
      case "subscription.activated":
        await handleSubscriptionActivated(webhookData)
        break
      case "subscription.cancelled":
        await handleSubscriptionStopped(webhookData)
        break
      case "subscription.halted":
        await handleSubscriptionStopped(webhookData)
        break
      case "subscription.charged":
        await handleSubscriptionCharged(webhookData)
        break
      default:
        // For any other events, acknowledge receipt but take no action
        console.log(`Unhandled Razorpay webhook event: ${webhookData.event}`)
        return new Response(null, { status: 200 })
    }

    // Successfully processed the webhook
    return new Response(null, { status: 200 })
  } catch (error) {
    console.error("Webhook processing error:", error)
    return new Response(null, { status: 500 })
  }
}
