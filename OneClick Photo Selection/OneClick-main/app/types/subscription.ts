export interface Subscription {
  id: string
  userId: string
  hasScheduledDowngrade: boolean
  downgradePricingOptionId: string
  currentPeriodStart: string
  currentPeriodEnd: string
  pricingOptionId: string
  price: number
  period: string
  planId: string
  razorpayPlanId: string
  planName: string
  maxAlbums: number
  maxPhotosPerAlbum: number
  albumValidity: number
  maxStorage: number
  maxFlipbooksPerAlbum: number
  // Additional fields for admin UI
  userDisplayName?: string
  startDate?: string | null
  endDate?: string | null
  razorpaySubscriptionId?: string | null
  // Pending downgrade information
  downgradePlan?: {
    planName: string
    features?: {
      maxAlbums: number
      maxPhotosPerAlbum: number
      albumValidity: number
      maxStorage: number
      maxFlipbooksPerAlbum: number
    }
  }
}
