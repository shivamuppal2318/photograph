export interface Folder {
  id: string
  name: string
  albumId: string
  albumName: string
  albumDate: string
  photosCount: number
  selectedPhotosCount: number
  storageUsed: number
}

export interface FolderSettings {
  showSelectedOnly: boolean
}
