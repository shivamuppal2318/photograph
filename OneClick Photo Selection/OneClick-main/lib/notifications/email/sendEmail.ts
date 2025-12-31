import nodemailer from "nodemailer"

if (
  !process.env.SMTP_HOST ||
  !process.env.SMTP_PORT ||
  !process.env.SMTP_USER ||
  !process.env.SMTP_PASSWORD ||
  !process.env.SMTP_FROM_EMAIL
) {
  throw new Error(
    "SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASSWORD, and SMTP_FROM_EMAIL must be set"
  )
}
if (isNaN(parseInt(process.env.SMTP_PORT, 10))) {
  throw new Error("SMTP_PORT must be a number")
}

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: parseInt(process.env.SMTP_PORT),
  secure: true,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASSWORD,
  },
})

interface SendEmailProps {
  from?: string
  to: string
  subject: string
  html: string
}

export async function sendEmail({
  from = "Admin",
  to,
  subject,
  html,
}: SendEmailProps) {
  const mailOptions = {
    from: `${from} <${process.env.SMTP_FROM_EMAIL}>`,
    to,
    subject,
    html,
  }
  await transporter.sendMail(mailOptions)
}
