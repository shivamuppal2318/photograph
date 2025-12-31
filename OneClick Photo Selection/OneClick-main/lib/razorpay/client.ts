import Razorpay from "razorpay"

/**
 * Get a configured Razorpay client instance
 * @returns Razorpay client instance or null if configuration is missing
 */
export function createInstance() {
  const key_id = process.env.NEXT_PUBLIC_RZP_KEY_ID
  const key_secret = process.env.RZP_KEY_SECRET

  if (!key_id || !key_secret) {
    throw new Error("Razorpay API credentials are not configured")
  }

  return new Razorpay({
    key_id,
    key_secret,
  })
}
