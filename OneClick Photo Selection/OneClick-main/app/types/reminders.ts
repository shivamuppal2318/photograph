export interface AlbumDeletionReminder {
  id: string
  albumId: string
  albumName: string
  ownerName: string
  client: string
  reminderNumber: number // First or second reminder
  albumExpiryDate: string
  createdAt: string
}

export interface SubscriptionExpiryReminder {
  id: string
  userId: string
  userName: string
  planName: string
  reminderNumber: number // First or second reminder
  planExpiryDate: string
  createdAt: string
}
