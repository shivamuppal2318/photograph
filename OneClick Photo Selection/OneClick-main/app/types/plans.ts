// Define enum type to match database enum
export type BillingPeriod = "monthly" | "yearly"

// Define frontend interfaces
export interface PricingOption {
  id: string
  planId: string
  period: BillingPeriod | null
  price: number | null
  razorpayPlanId: string | null
}

export interface Plan {
  id: string
  name: string
  maxAlbums: number
  maxPhotosPerAlbum: number
  albumValidity: number
  maxStorage: number
  maxFlipbooksPerAlbum: number
}
