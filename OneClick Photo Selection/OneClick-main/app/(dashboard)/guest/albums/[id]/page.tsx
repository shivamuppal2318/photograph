"use client"

import { useParams } from "next/navigation"
import { AlbumPage } from "@/components/albums/AlbumPage"

export default function EndUserAlbumPage() {
  const { id: albumId } = useParams()

  return <AlbumPage albumId={albumId as string} />
}
