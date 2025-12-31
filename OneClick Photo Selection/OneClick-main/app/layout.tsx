import type { Metadata } from "next"
import { Inter, Montserrat } from "next/font/google"
import "./globals.css"
import Providers from "@/providers"
import type React from "react"
import { Toaster } from "@/components/ui/toaster"

const inter = Inter({ subsets: ["latin"] })
const montserrat = Montserrat({
  subsets: ["latin"],
  weight: ["600"],
  variable: "--font-montserrat",
})

export const metadata: Metadata = {
  title:
    "OneClick - Photo Selection & Collaboration Platform for Photographers",
  description:
    "Effortlessly manage, share, and collaborate with clients on photo selections. Enhance your photography business with AI-powered tools and secure, easy-to-use features.",
  keywords: [
    "photo selection platform",
    "photographer collaboration",
    "AI photo editing",
    "photo album management",
    "client photo selection",
    "photography tools",
    "secure photo sharing",
    "flipbook creation for photographers",
  ],
  openGraph: {
    title:
      "OneClick - Photo Selection & Collaboration Platform for Photographers",
    description:
      "Effortlessly manage, share, and collaborate with clients on photo selections. Enhance your photography business with AI-powered tools and secure, easy-to-use features.",
    url: "https://photoselection.oneclickalbum.in",
    siteName: "OneClick",
    type: "website",
  },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${inter.className} ${montserrat.variable}`}>
        <Providers>
          {children}
          <Toaster />
        </Providers>
      </body>
    </html>
  )
}

export const dynamic = "force-dynamic"
