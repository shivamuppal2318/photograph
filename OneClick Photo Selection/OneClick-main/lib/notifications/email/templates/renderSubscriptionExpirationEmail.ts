interface SubscriptionExpirationEmailProps {
  userName: string
  daysRemaining: number
  subscriptionEndDate?: string
}

export function renderSubscriptionExpirationEmail({
  userName,
  daysRemaining,
  subscriptionEndDate,
}: SubscriptionExpirationEmailProps): string {
  return `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 2px; color: #333; line-height: 1.5">
      <div style="background-color: #f8f9fa; padding: 20px; border-radius: 8px; border-top: 4px solid #f57724">
        <h1 style="color: #f57724; font-size: 24px; margin: 0 0 16px">
          Subscription Expiring Soon
        </h1>
        <p style="font-size: 16px; margin: 8px 0">
          Dear ${userName},
        </p>
        <p style="font-size: 16px; margin: 16px 0">
          This is a reminder that your OneClick subscription will expire in ${daysRemaining} ${
            daysRemaining === 1 ? "day" : "days"
          }.
        </p>
        
        <div style="background-color: #ffffff; border: 1px solid #e2e8f0; border-radius: 6px; padding: 16px; margin: 24px 0; text-align: center">
          <p style="font-weight: bold; margin: 0 0 8px">Subscription Status</p>
          <div style="font-family: sans-serif; font-size: 18px; padding: 12px; background-color: #f1f5f9; border-radius: 4px; margin: 0 auto 16px; display: inline-block;">
            Expires in <span style="font-weight: bold; color: ${
              daysRemaining <= 1 ? "#e53e3e" : "#f57724"
            }">${daysRemaining} ${daysRemaining === 1 ? "day" : "days"}</span>
            ${
              subscriptionEndDate
                ? `<br><span style="font-size: 14px; color: #64748b">(${subscriptionEndDate})</span>`
                : ""
            }
          </div>
        </div>

        <p style="font-size: 16px; margin: 16px 0">
          To ensure uninterrupted access to OneClick, please renew your subscription before it expires.
        </p>

        <div style="font-size: 14px; color: #64748b; margin-top: 32px">
          <p>
            If you have any questions or need assistance with your subscription, feel free to reach out to our support team.
          </p>
          <p style="margin-top: 16px">
            Best regards,<br />
            OneClick Team
          </p>
        </div>
      </div>
    </div>
  `
}
