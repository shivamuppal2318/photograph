"use client"

import { useParams } from "next/navigation"
import { AlbumPage } from "@/components/albums/AlbumPage"

export default function PhotographerAlbumPage() {
  const params = useParams()
  const { id: albumId } = params

  return <AlbumPage albumId={albumId as string} />
}
