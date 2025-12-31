import twilio from "npm:twilio"
import { Webhook } from "https://esm.sh/standardwebhooks@1.0.0"

Deno.serve(async (req) => {
  const payload = await req.text()
  const hookSecret = Deno.env
    .get("SEND_SMS_HOOK_SECRET")
    .replace("v1,whsec_", "")
  // Extract headers and security specific fields
  const headers = Object.fromEntries(req.headers)
  const wh = new Webhook(hookSecret)
  const data = wh.verify(payload, headers)

  try {
    // Get Twilio credentials from environment variables
    const accountSid = Deno.env.get("TWILIO_ACCOUNT_SID")
    const authToken = Deno.env.get("TWILIO_AUTH_TOKEN")
    const fromNumber = Deno.env.get("TWILIO_WHATSAPP_FROM")
    const templateSid = Deno.env.get("TWILIO_WHATSAPP_ACCESS_CODE_SID")

    if (!accountSid || !authToken || !fromNumber || !templateSid) {
      throw new Error("Missing Twilio credentials")
    }

    const client = new twilio(accountSid, authToken)
    await client.messages.create({
      from: `whatsapp:+${fromNumber}`,
      to: `whatsapp:+${data.user.phone}`,
      contentSid: templateSid,
      contentVariables: JSON.stringify({ 1: data.sms.otp }),
    })

    return new Response(JSON.stringify({ message: "Message sent" }), {
      headers: { "Content-Type": "application/json" },
      status: 200,
    })
  } catch (error) {
    console.error("Error:", error)
    const errorMessage =
      error instanceof Error ? error.message : "Unknown error occurred"
    return new Response(JSON.stringify({ error: errorMessage }), {
      headers: { "Content-Type": "application/json" },
      status: 400,
    })
  }
})
