export interface Flipbook {
  id: string
  name: string
  albumId: string
  albumName: string
  storagePath: string
  bucketName: string
  objectId: string
  createdAt: string
  storageUsed: number
  url?: string
}
