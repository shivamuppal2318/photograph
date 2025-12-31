import { Database } from "./database"

export type SelectionStatus = Database["public"]["Enums"]["selection_status"]

export interface AlbumData {
  id: string
  name: string
  customer: string
  customerId: string
  coverImageUrl?: string
  createdAt: string
  deletionDate: string
  downloadEnabled: boolean
  selectionEnabled: boolean
  selectionStatus: SelectionStatus
  accessCode: string
  photosCount: number
  selectedPhotosCount: number
  folderCount: number
  storageUsed: number
  flipbookCount: number
  maxPhotos: number
  maxFlipbooks: number
}
