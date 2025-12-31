"use client"

import { useParams } from "next/navigation"
import { FolderPage } from "@/components/folders/FolderPage"

export default function PhotographerFolderPage() {
  const params = useParams()
  const { folderId } = params

  return <FolderPage folderId={folderId as string} />
}
