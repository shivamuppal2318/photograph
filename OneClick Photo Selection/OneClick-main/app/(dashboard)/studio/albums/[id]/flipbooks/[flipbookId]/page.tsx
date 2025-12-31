"use client"

import { useParams } from "next/navigation"
import { FlipbookPage } from "@/components/flipbooks/FlipbookPage"

export default function PhotographerFlipbookPage() {
  const params = useParams()
  const { id: albumId, flipbookId } = params

  return (
    <FlipbookPage
      albumId={albumId as string}
      flipbookId={flipbookId as string}
    />
  )
}
