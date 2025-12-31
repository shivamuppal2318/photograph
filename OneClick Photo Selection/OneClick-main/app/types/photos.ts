export interface Photo {
  id: string
  filename: string
  url: string
  storagePath: string
  bucketName: string
  selected: boolean
  localSelected?: boolean
  folderId: string
  createdAt: string
}
