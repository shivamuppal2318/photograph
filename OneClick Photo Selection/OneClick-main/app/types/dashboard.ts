// Dashboard statistics types
export type DashboardStats = {
  totalUsers: number
  paidSubscriptions: number
  totalAlbums: number
  revenue: number // Derived as sum of subscription amounts
  totalStorage: number // in GB
  totalPhotos: number
  totalSelectedPhotos: number
  totalFlipbooks: number
  totalCustomers: number
  pendingOneClickRequests: number
  usersByRole: {
    photographers: number
    labs: number
  }
  subscriptionsByTier: {
    free: number
    pro: number
    proPlus: number
  }
}
