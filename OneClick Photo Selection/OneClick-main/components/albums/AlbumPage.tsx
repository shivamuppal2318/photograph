"use client"

import { useQuery } from "@tanstack/react-query"
import { Card, CardContent, CardFooter } from "@/components/ui/card"
import { User, ImageIcon, Printer, Calendar, TrashIcon } from "lucide-react"
import { Loading } from "@/components/ui/loading"
import Image from "next/image"
import { format } from "date-fns"

import { fetchAlbumById } from "@/lib/supabase/actions/albumActions"
import { AlbumActions } from "@/components/albums/AlbumActions"
import { AlbumFolders } from "@/components/folders/AlbumFolders"
import { AlbumFlipbooks } from "@/components/flipbooks/AlbumFlipbooks"
import { useSession } from "@/providers/session-provider"
import { StatusBadge } from "../status-badge"
import { SelectionCompleteButton } from "@/components/albums/SelectionCompleteButton"

interface AlbumPageProps {
  albumId: string
}

export function AlbumPage({ albumId }: AlbumPageProps) {
  const { session, isLoading: sessionLoading } = useSession()

  const { data: albumDataRes, isLoading: albumDataLoading } = useQuery({
    queryKey: ["album", albumId],
    queryFn: () => fetchAlbumById(albumId),
  })

  if (albumDataLoading || sessionLoading) return <Loading />
  if (!session || !albumDataRes || !albumDataRes.data) return <></>

  const userRole = session.user.user_role
  const showActions = ["admin", "photographer", "lab"].includes(userRole)
  const isGuestUser = userRole === "guest"
  const albumData = albumDataRes.data

  return (
    <div className="space-y-8">
      {/* Album Header with Overlay */}
      <Card className="rounded-lg overflow-hidden border">
        <CardContent className="relative aspect-video sm:aspect-[21/6] w-full">
          <div className="absolute inset-0 bg-black/50 z-10" />
          <Image
            src={"/album-banner.jpg"}
            alt="Album Cover"
            fill
            className="object-cover object-top"
          />
          <div className="absolute bottom-0 left-0 right-0 sm:px-8 py-4 sm:py-6 z-20 flex flex-col sm:flex-row items-center sm:items-end justify-between">
            <div className="grow">
              {albumData.coverImageUrl && (
                <div className="w-full sm:w-1/2 aspect-video relative rounded-md overflow-hidden max-sm:hidden">
                  <Image
                    src={albumData.coverImageUrl}
                    alt="Album Cover"
                    fill
                    className="object-cover object-top"
                  />
                </div>
              )}
              <h1 className="text-2xl font-bold tracking-tight text-white">
                {albumData.name}
              </h1>
            </div>

            <div className="flex flex-col gap-2 sm:gap-4 items-center sm:items-end">
              <StatusBadge status={albumData.selectionStatus} />
              {showActions && (
                <div className="rounded-lg bg-card/80 px-2 py-1 sm:px-4 sm:py-2">
                  <AlbumActions albumId={albumId} />
                </div>
              )}
              {isGuestUser && albumData.selectionStatus === "pending" && (
                <SelectionCompleteButton albumId={albumId} />
              )}
            </div>
          </div>
        </CardContent>

        {/* Album Info and Actions */}
        <CardFooter className="bg-card px-8 py-6 grid grid-cols-2 md:grid-cols-3 gap-6">
          {albumData.customer && (
            <div className="flex flex-col space-y-1">
              <span className="text-xs font-medium text-muted-foreground">
                Client
              </span>
              <div className="flex items-center">
                <User className="mr-2 h-4 w-4 text-muted-foreground" />
                <span className="text-sm font-medium">
                  {albumData.customer}
                </span>
              </div>
            </div>
          )}
          <div className="flex flex-col space-y-1">
            <span className="text-xs font-medium text-muted-foreground">
              Total Photos
            </span>
            <div className="flex items-center">
              <ImageIcon className="mr-2 h-4 w-4 text-muted-foreground" />
              <span className="text-sm font-medium">
                {albumData.photosCount}
              </span>
            </div>
          </div>
          <div className="flex flex-col space-y-1">
            <span className="text-xs font-medium text-muted-foreground">
              Total Selected
            </span>
            <div className="flex items-center">
              <Printer className="mr-2 h-4 w-4 text-muted-foreground" />
              <span className="text-sm font-medium">
                {albumData.selectedPhotosCount}
              </span>
            </div>
          </div>
          <div className="flex flex-col space-y-1">
            <span className="text-xs font-medium text-muted-foreground">
              Created On
            </span>
            <div className="flex items-center">
              <Calendar className="mr-2 h-4 w-4 text-muted-foreground" />
              <span className="text-sm font-medium">
                {format(new Date(albumData.createdAt), "PP")}
              </span>
            </div>
          </div>
          <div className="flex flex-col space-y-1">
            <span className="text-xs font-medium text-muted-foreground">
              Deletion Date
            </span>
            <div className="flex items-center">
              <TrashIcon className="mr-2 h-4 w-4 text-muted-foreground" />
              <span className="text-sm font-medium">
                {format(new Date(albumData.deletionDate), "PP")}
              </span>
            </div>
          </div>
        </CardFooter>
      </Card>

      <Card>
        <CardContent className="p-6">
          <AlbumFolders albumId={albumId} />
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-6">
          <AlbumFlipbooks albumId={albumId} />
        </CardContent>
      </Card>
    </div>
  )
}
