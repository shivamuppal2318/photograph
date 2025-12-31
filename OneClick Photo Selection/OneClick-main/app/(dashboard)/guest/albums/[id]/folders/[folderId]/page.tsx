"use client"

import { useParams } from "next/navigation"
import { FolderPage } from "@/components/folders/FolderPage"

export default function EndUserFolderPage() {
  const params = useParams()
  const { folderId } = params

  return (
    <div className="w-full p-2">
      <FolderPage folderId={folderId as string} />
    </div>
  )
}
