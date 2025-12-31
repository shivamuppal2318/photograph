"use client"

import { Separator } from "@/components/ui/separator"
import { PhotoGrid } from "@/components/photos/PhotoGrid"
import { FolderHeader } from "@/components/folders/FolderHeader"
import { PhotosActions } from "@/components/photos/PhotosActions"

interface FolderPageProps {
  folderId: string
}

export function FolderPage({ folderId }: FolderPageProps) {
  return (
    <div className="space-y-6">
      <FolderHeader folderId={folderId} />
      <PhotosActions folderId={folderId} />
      <Separator />
      <PhotoGrid folderId={folderId} />
    </div>
  )
}
