interface FlipbookShareEmailProps {
  customerName: string
  accessCode: string
  flipbookUrl: string
  flipbookName: string
}

export function renderFlipbookShareEmail({
  customerName,
  accessCode,
  flipbookUrl,
  flipbookName,
}: FlipbookShareEmailProps): string {
  return `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 2px; color: #333; line-height: 1.5">
      <div style="background-color: #f8f9fa; padding: 20px; border-radius: 8px; border-top: 4px solid #f57724">
        <h1 style="color: #f57724; font-size: 24px; margin: 0 0 16px">
          Your Flipbook "${flipbookName}" is Ready!
        </h1>
        <p style="font-size: 16px; margin: 8px 0">
          Dear ${customerName},
        </p>
        <p style="font-size: 16px; margin: 16px 0">
          We are delighted to inform you that your flipbook is now ready for viewing.
        </p>
        
        <div style="background-color: #ffffff; border: 1px solid #e2e8f0; border-radius: 6px; padding: 16px; margin: 24px 0; text-align: center">
          <p style="font-weight: bold; margin: 0 0 8px">Your Access Code</p>
          <div style="font-family: monospace; letter-spacing: 2px; font-size: 24px; padding: 12px; background-color: #f1f5f9; border-radius: 4px; margin: 0 auto 16px; display: inline-block; min-width: 150px">
            ${accessCode}
          </div>
          
          <div style="margin-top: 24px; margin-bottom: 24px">
            <a href="${flipbookUrl}" style="background-color: #f57724; color: white; padding: 12px 24px; border-radius: 4px; text-decoration: none; font-weight: bold; display: inline-block">
              View Your Flipbook
            </a>
          </div>

          <div style="margin: 24px 0">
            <img 
              src="https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=${encodeURIComponent(
                flipbookUrl
              )}" 
              alt="QR Code" 
              style="display: block; margin: 0 auto; width: 150px; height: 150px" 
            />
            <p style="font-size: 14px; margin: 12px 0 0; color: #64748b">
              Scan this QR code to access your flipbook
            </p>
          </div>
        </div>
        <div style="font-size: 14px; color: #64748b; margin-top: 32px">
        <p>
          If you have any questions or need assistance, feel free to reach out.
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
