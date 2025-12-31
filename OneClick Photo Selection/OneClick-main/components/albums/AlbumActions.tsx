"use client"

import { Button } from "@/components/ui/button"
import { Switch } from "@/components/ui/switch"
import { Download, Share2, Trash2, Loader2, Pencil, Wrench } from "lucide-react"
import { useQuery, useQueryClient } from "@tanstack/react-query"
import {
  fetchAlbumById,
  updateAlbum,
  fetchSelectedPhotoNames,
} from "@/lib/supabase/actions/albumActions"
import useMutation from "@/hooks/useMutation"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import { useState, useCallback } from "react"
import { DeleteAlbumDialog } from "./DeleteAlbumDialog"
import { ShareDialog } from "@/components/shared/ShareDialog"
import { Separator } from "@/components/ui/separator"
import useDownload from "@/hooks/use-download"
import { useToast } from "@/hooks/use-toast"
import { AlbumData } from "@/app/types/albums"
import { useRouter } from "next/navigation"
import { fetchUserProfile } from "@/lib/supabase/actions/profileActions"
import JSZip from "jszip"
import { RenameAlbumDialog } from "./RenameAlbumDialog"

interface AlbumActionsProps {
  albumId: string
}

export function AlbumActions({ albumId }: AlbumActionsProps) {
  const router = useRouter()
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false)
  const [isShareDialogOpen, setIsShareDialogOpen] = useState(false)
  const [isRenameDialogOpen, setIsRenameDialogOpen] = useState(false)
  const queryClient = useQueryClient()
  const { download, isDownloading } = useDownload()
  const { toast } = useToast()
  const updateAlbumMutation = useMutation(updateAlbum)

  const { data: albumResponse, isLoading: isLoadingAlbums } = useQuery({
    queryKey: ["album", albumId],
    queryFn: () => fetchAlbumById(albumId),
  })
  const album = albumResponse?.data

  const { data: profileResponse, isLoading: isProfileLoading } = useQuery({
    queryKey: ["userProfile"],
    queryFn: () => fetchUserProfile(),
  })
  const profile = profileResponse?.data

  const handleToggleSetting = (
    setting: "downloadEnabled" | "selectionEnabled",
    enabled: boolean
  ) => {
    // Optimistically update the UI
    queryClient.setQueryData(
      ["album", albumId],
      (oldData: { data?: AlbumData } | undefined) => {
        if (!oldData?.data) return oldData
        return {
          ...oldData,
          data: {
            ...oldData.data,
            [setting]: enabled,
          },
        }
      }
    )

    updateAlbumMutation.mutate(
      {
        id: albumId,
        [setting]: enabled,
      },
      {
        onSettled: async () => {
          await queryClient.invalidateQueries({ queryKey: ["album", albumId] })
        },
      }
    )
  }

  const handleDownloadPhotoNames = useCallback(async () => {
    try {
      // Use the new server action to get selected photo names
      const response = await fetchSelectedPhotoNames(albumId)

      if (!response.success) {
        throw new Error(
          response.message || "Failed to fetch selected photo names"
        )
      }

      const photosByFolder = response.data || {}
      const folderEntries = Object.entries(photosByFolder)

      if (folderEntries.length === 0) {
        toast({
          title: "No selected photos",
          description: "There are no selected photos.",
          variant: "destructive",
        })
        return
      }

      // Create a zip file with a txt file for each folder
      const zip = new JSZip()

      // Add a txt file for each folder
      folderEntries.forEach(([_, { folderName, photos }]) => {
        const fileContent = photos.join("\n")
        zip.file(`${folderName}.txt`, fileContent)
      })

      // Generate the zip file
      const zipBlob = await zip.generateAsync({ type: "blob" })
      const url = URL.createObjectURL(zipBlob)

      // Use the download hook to download the zip file
      download({
        url,
        filename: `${album?.name || "album"}_selected_photos.zip`,
      })

      // Clean up the URL object
      URL.revokeObjectURL(url)
    } catch (error) {
      console.error("Error downloading photo names:", error)
      toast({
        title: "Error",
        description: "Failed to download selected photo names",
        variant: "destructive",
      })
    }
  }, [albumId, download, album?.name, toast])

  if (isLoadingAlbums || isProfileLoading || !album || !profile) return <></>

  return (
    <div className="flex items-center gap-2 sm:gap-4">
      <div className="flex items-center gap-2 sm:gap-6">
        <div className="flex flex-col gap-1">
          <span className="text-xs font-medium">Selection</span>
          <div className="flex items-center gap-2">
            <Switch
              disabled={updateAlbumMutation.isPending}
              checked={album.selectionEnabled}
              onCheckedChange={(checked) =>
                handleToggleSetting("selectionEnabled", checked)
              }
            />
          </div>
        </div>
        <div className="flex flex-col gap-1">
          <span className="text-xs font-medium">Downloads</span>
          <div className="flex items-center gap-2">
            <Switch
              disabled={updateAlbumMutation.isPending}
              checked={album.downloadEnabled}
              onCheckedChange={(checked) =>
                handleToggleSetting("downloadEnabled", checked)
              }
            />
          </div>
        </div>
      </div>

      <Separator orientation="vertical" className="h-8 bg-foreground/30" />

      <div className="flex items-center">
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setIsRenameDialogOpen(true)}
            >
              <Pencil />
            </Button>
          </TooltipTrigger>
          <TooltipContent>
            <p>Rename Album</p>
          </TooltipContent>
        </Tooltip>

        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setIsShareDialogOpen(true)}
            >
              <Share2 />
            </Button>
          </TooltipTrigger>
          <TooltipContent>
            <p>Share Album</p>
          </TooltipContent>
        </Tooltip>

        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              variant="ghost"
              size="icon"
              onClick={handleDownloadPhotoNames}
              disabled={isDownloading}
            >
              {isDownloading ? (
                <Loader2 className="animate-spin" />
              ) : (
                <Download />
              )}
            </Button>
          </TooltipTrigger>
          <TooltipContent>
            <p>Download Photo Names</p>
          </TooltipContent>
        </Tooltip>

        <Tooltip>
          <TooltipTrigger asChild>
            <Button variant="ghost" size="icon" asChild>
              <a href="/Photo Selection Tool.zip" download>
                <Wrench />
              </a>
            </Button>
          </TooltipTrigger>
          <TooltipContent>
            <p>Download Selection Tool</p>
          </TooltipContent>
        </Tooltip>

        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setIsDeleteDialogOpen(true)}
              className="text-destructive hover:text-destructive hover:bg-destructive/10"
            >
              <Trash2 />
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
        albumId={albumId}
        onSuccess={() => {
          const newPath = `${
            profile.role === "admin" ? "/admin" : "/studio"
          }/albums`
          router.replace(newPath)
        }}
      />

      <ShareDialog
        open={isShareDialogOpen}
        onOpenChange={setIsShareDialogOpen}
        itemId={albumId}
        itemType="album"
      />

      <RenameAlbumDialog
        open={isRenameDialogOpen}
        onOpenChange={setIsRenameDialogOpen}
        albumId={albumId}
      />
    </div>
  )
}
