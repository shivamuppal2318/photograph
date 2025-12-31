"use client"

import { useState } from "react"
import { useQuery } from "@tanstack/react-query"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { fetchAlbums } from "@/lib/supabase/actions/albumActions"
import { fetchSubscription } from "@/app/actions/subscriptionActions"
import { PlusCircle } from "lucide-react"
import { CreateAlbumDialog } from "@/components/albums/CreateAlbumDialog"
import { AlbumCard } from "@/components/albums/AlbumCard"
import { EmptyAlbumState } from "@/components/albums/EmptyAlbumState"
import { Loading } from "@/components/ui/loading"
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip"

export default function AlbumsPage() {
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false)

  const { data: albumsResponse, isLoading: isLoadingAlbums } = useQuery({
    queryKey: ["albums"],
    queryFn: () => fetchAlbums(),
  })

  const { data: subscriptionResponse, isLoading: isLoadingSubscription } =
    useQuery({
      queryKey: ["subscription"],
      queryFn: () => fetchSubscription(),
    })

  const handleCreateAlbum = () => {
    setIsCreateDialogOpen(true)
  }

  if (isLoadingAlbums || isLoadingSubscription) return <Loading />

  const albums = albumsResponse?.data || []
  const subscription = subscriptionResponse?.data

  const maxAlbums = subscription?.maxAlbums || 0
  const hasReachedAlbumLimit = albums.length >= maxAlbums

  return (
    <Card>
      <CardHeader>
        <div className="flex justify-between items-center">
          <CardTitle>Albums</CardTitle>
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  onClick={handleCreateAlbum}
                  className="gap-2"
                  disabled={hasReachedAlbumLimit}
                >
                  <PlusCircle />
                  Album
                </Button>
              </TooltipTrigger>
              {hasReachedAlbumLimit && (
                <TooltipContent>
                  <p>Plan limit of {maxAlbums} albums reached</p>
                </TooltipContent>
              )}
            </Tooltip>
          </TooltipProvider>
        </div>
      </CardHeader>
      <CardContent>
        {albums.length === 0 ? (
          <EmptyAlbumState onCreateAlbum={handleCreateAlbum} />
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {albums.map((album) => (
              <AlbumCard key={album.id} album={album} />
            ))}
          </div>
        )}

        <CreateAlbumDialog
          open={isCreateDialogOpen}
          onOpenChange={setIsCreateDialogOpen}
        />
      </CardContent>
    </Card>
  )
}
