import { format } from "date-fns"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Switch } from "@/components/ui/switch"
import Link from "next/link"
import { Eye, Trash2, User, Share2 } from "lucide-react"
import { AlbumData } from "@/app/types/albums"
import { updateAlbum } from "@/lib/supabase/actions/albumActions"
import useMutation from "@/hooks/useMutation"
import { useQueryClient } from "@tanstack/react-query"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import Image from "next/image"
import { StatusBadge } from "../status-badge"
import { useState } from "react"
import { DeleteAlbumDialog } from "./DeleteAlbumDialog"
import { ShareDialog } from "@/components/shared/ShareDialog"

interface AlbumCardProps {
  album: AlbumData
}

export function AlbumCard({ album }: AlbumCardProps) {
  const queryClient = useQueryClient()
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false)
  const [isShareDialogOpen, setIsShareDialogOpen] = useState(false)

  const updateAlbumMutation = useMutation(updateAlbum)

  const handleToggleDownload = (albumId: string, currentValue: boolean) => {
    handleOptimisticToggle(albumId, "downloadEnabled", currentValue)
  }

  const handleToggleSelection = (albumId: string, currentValue: boolean) => {
    handleOptimisticToggle(albumId, "selectionEnabled", currentValue)
  }

  // Helper function for optimistic updates
  const handleOptimisticToggle = <K extends keyof AlbumData>(
    albumId: string,
    field: K,
    currentValue: boolean
  ) => {
    const newValue = !currentValue

    // Optimistically update the UI
    queryClient.setQueryData(
      ["albums"],
      (oldData: { data: AlbumData[] } | undefined) => {
        if (!oldData?.data) return oldData
        return {
          ...oldData,
          data: oldData.data.map((a: AlbumData) =>
            a.id === albumId ? { ...a, [field]: newValue } : a
          ),
        }
      }
    )

    updateAlbumMutation.mutate(
      {
        id: albumId,
        [field]: newValue,
      },
      {
        onSettled: async () => {
          await queryClient.invalidateQueries({ queryKey: ["albums"] })
        },
      }
    )
  }

  return (
    <Card className="overflow-hidden flex flex-col transition-all duration-200 hover:shadow-md">
      <Link href={`/studio/albums/${album.id}`} className="relative">
        <Image
          src={album.coverImageUrl || "/wedding.jpeg"}
          alt="Cover"
          width={1960}
          height={1080}
          className="w-full aspect-video object-contain object-center"
        />
        {album.createdAt &&
          new Date(album.createdAt) >
            new Date(Date.now() - 3 * 24 * 60 * 60 * 1000) && (
            <div className="absolute top-2 right-2 bg-green-600 text-white px-2 py-1 rounded-full text-xs">
              New
            </div>
          )}
      </Link>
      <CardHeader className="pb-2 border-t">
        <CardTitle className="line-clamp-1">{album.name}</CardTitle>
        <div className="text-sm flex items-center mt-1">
          <User className="h-3.5 w-3.5 mr-1 text-muted-foreground" />
          <span>{album.customer}</span>
        </div>
      </CardHeader>
      <CardContent className="flex-grow">
        <div className="text-xs  my-2 grid grid-cols-2 gap-2">
          {album.createdAt && (
            <>
              <span className="text-muted-foreground">Created</span>
              <span>{format(new Date(album.createdAt), "PPP")}</span>
            </>
          )}
          {album.deletionDate && (
            <>
              <span className="text-muted-foreground">Deletion Date</span>
              <span>{format(new Date(album.deletionDate), "PPP")}</span>
            </>
          )}
        </div>
        <div className="grid grid-cols-2 gap-4 mb-4">
          <div className="flex flex-col bg-muted/40 p-3 rounded-md">
            <span className="text-xs text-muted-foreground">Photos</span>
            <span className="text-xl font-medium">{album.photosCount}</span>
          </div>
          <div className="flex flex-col bg-muted/40 p-3 rounded-md">
            <span className="text-xs text-muted-foreground">Selected</span>
            <span className="text-xl font-medium">
              {album.selectedPhotosCount}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4 mb-4">
          <div className="flex flex-col bg-muted/40 p-3 rounded-md">
            <span className="text-xs text-muted-foreground">Folders</span>
            <span className="text-xl font-medium">{album.folderCount}</span>
          </div>
          <div className="flex flex-col bg-muted/40 p-3 rounded-md">
            <span className="text-xs text-muted-foreground">Flipbooks</span>
            <span className="text-xl font-medium">{album.flipbookCount}</span>
          </div>
        </div>

        <StatusBadge
          status={album.selectionStatus}
          className="w-full justify-center mb-4"
        />
        <div className="space-y-2 border-t pt-4">
          <div className="flex justify-between items-center">
            <div>
              <span className="text-sm">Downloads</span>
              <p className="text-xs text-muted-foreground">
                {album.downloadEnabled
                  ? "Clients can download photos"
                  : "Downloads disabled"}
              </p>
            </div>
            <Switch
              disabled={updateAlbumMutation.isPending}
              checked={album.downloadEnabled}
              onCheckedChange={() =>
                handleToggleDownload(album.id, album.downloadEnabled)
              }
            />
          </div>
          <div className="flex justify-between items-center">
            <div>
              <span className="text-sm">Selection</span>
              <p className="text-xs text-muted-foreground">
                {album.selectionEnabled
                  ? "Clients can select photos"
                  : "Selection disabled"}
              </p>
            </div>
            <Switch
              disabled={updateAlbumMutation.isPending}
              checked={album.selectionEnabled}
              onCheckedChange={() =>
                handleToggleSelection(album.id, album.selectionEnabled)
              }
            />
          </div>
        </div>
      </CardContent>
      <div className="p-4 pt-2 border-t flex justify-center gap-4">
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setIsShareDialogOpen(true)}
            >
              <Share2 className="h-5 w-5" />
            </Button>
          </TooltipTrigger>
          <TooltipContent>
            <p>Share Album</p>
          </TooltipContent>
        </Tooltip>

        <Tooltip>
          <TooltipTrigger asChild>
            <Button variant="ghost" size="icon" asChild>
              <Link href={`/studio/albums/${album.id}`}>
                <Eye className="h-5 w-5" />
              </Link>
            </Button>
          </TooltipTrigger>
          <TooltipContent>
            <p>View Album</p>
          </TooltipContent>
        </Tooltip>

        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setIsDeleteDialogOpen(true)}
              className="text-red-500 hover:text-red-600 hover:bg-red-50"
            >
              <Trash2 className="h-5 w-5" />
            </Button>
          </TooltipTrigger>
          <TooltipContent>
            <p>Delete Album</p>
          </TooltipContent>
        </Tooltip>
      </div>

      <DeleteAlbumDialog
        open={isDeleteDialogOpen}
        onOpenChange={setIsDeleteDialogOpen}
        albumId={album.id}
      />

      <ShareDialog
        open={isShareDialogOpen}
        onOpenChange={setIsShareDialogOpen}
        itemId={album.id}
        itemType="album"
      />
    </Card>
  )
}
