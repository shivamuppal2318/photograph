declare global {
  interface Window {
    Razorpay: new (options: RazorpayOptions) => RazorpayInstance
  }
}

interface RazorpayOptions {
  key: string
  subscription_id: string
  prefill?: {
    name?: string
    email?: string
    contact?: string
  }
  handler: (response: RazorpayPaymentResponse) => void
}

interface RazorpayInstance {
  open: () => void
}

export interface RazorpayPaymentResponse {
  razorpay_payment_id: string
  razorpay_signature: string
  razorpay_subscription_id: string
}

/**
 * Razorpay webhook event payload structure
 */
export interface RazorpayWebhookPayload {
  entity: string
  account_id: string
  event: string
  contains: string[]
  payload: {
    subscription: { entity: RazorpaySubscription }
  }
  created_at: number
}

export interface RazorpaySubscription {
  id: string
  entity: string
  plan_id: string
  customer_id: string
  status: string
  start_at: number
  total_count: number
  current_start: number
  current_end: number
  ended_at: number | null
  quantity: number
  notes: {
    user_id?: string
    pricing_option_id?: string
    previous_subscription_id?: string
    [key: string]: string | undefined
  }
  [key: string]: unknown
}

export interface RazorpayPayment {
  id: string
  entity: string
  amount: number
  currency: string
  status: string
  [key: string]: unknown
}
