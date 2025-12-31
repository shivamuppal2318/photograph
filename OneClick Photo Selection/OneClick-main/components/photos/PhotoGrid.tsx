"use client"

import { Check } from "lucide-react"
import Image from "next/image"
import { cn } from "@/lib/utils"
import { useQuery, useQueryClient } from "@tanstack/react-query"
import { useCallback, useMemo, useState } from "react"
import { PhotoDropdown } from "./PhotoDropdown"
import { useSession } from "@/providers/session-provider"
import { FolderSettings } from "@/app/types/folders"
import { fetchPhotos } from "@/lib/supabase/actions/photoActions"
import { fetchFolderData } from "@/lib/supabase/actions/folderActions"
import { fetchAlbumById } from "@/lib/supabase/actions/albumActions"
import { Badge } from "@/components/ui/badge"
import { Skeleton } from "@/components/ui/skeleton"

interface PhotoGridProps {
  folderId: string
}

export function PhotoGrid({ folderId }: PhotoGridProps) {
  // Hooks
  const queryClient = useQueryClient()
  const { session } = useSession()
  const [loadedImages, setLoadedImages] = useState<Record<string, boolean>>({})

  const { data: folderResponse } = useQuery({
    queryKey: ["folder", folderId],
    queryFn: () => fetchFolderData(folderId),
  })

  const folder = folderResponse?.data

  const { data: albumResponse } = useQuery({
    queryKey: ["album", folder?.albumId],
    queryFn: () => fetchAlbumById(folder?.albumId || ""),
    enabled: !!folder?.albumId,
  })

  const album = albumResponse?.data

  const userRole = session?.user.user_role
  const isAdmin = ["photographer", "lab", "admin"].includes(userRole || "")
  const isSelectionEnabled =
    isAdmin || album?.selectionEnabled || album?.downloadEnabled

  // Settings state
  const { data: settings = { showSelectedOnly: false } } =
    useQuery<FolderSettings>({
      queryKey: ["folder", folderId, "settings"],
      queryFn: () => ({ showSelectedOnly: false }),
      initialData: { showSelectedOnly: false },
    })

  // React Query initializes with undefined data and isLoading=true until the data is fetched
  // This is why photosResponse is initially undefined before images load
  const { data: photosResponse, isLoading: isLoadingPhotos } = useQuery({
    queryKey: ["folder", folderId, "photos"],
    queryFn: () => fetchPhotos({ folderId }),
  })

  const photos = useMemo(() => photosResponse?.data ?? [], [photosResponse])

  const filteredPhotos = photos.filter(
    (photo) => !settings.showSelectedOnly || photo.selected
  )

  const togglePhotoSelection = useCallback(
    (id: string) => {
      if (!isSelectionEnabled) return

      const updatedPhotos = photos.map((photo) =>
        photo.id === id
          ? { ...photo, localSelected: !Boolean(photo.localSelected) }
          : photo
      )

      queryClient.setQueryData(["folder", folderId, "photos"], {
        success: true,
        data: updatedPhotos,
      })
    },
    [photos, queryClient, folderId, isSelectionEnabled]
  )

  const handleImageLoad = useCallback((id: string) => {
    setLoadedImages((prev) => ({ ...prev, [id]: true }))
  }, [])

  // Early return for database query loading
  if (isLoadingPhotos) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {Array(12)
          .fill(0)
          .map((_, index) => (
            <div key={`skeleton-${index}`} className="relative">
              <Skeleton className="aspect-square w-full rounded-md" />
            </div>
          ))}
      </div>
    )
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
      {filteredPhotos.map((photo, index) => (
        <div
          key={photo.id}
          className={cn(
            "relative transition-all duration-200 group",
            photo.localSelected && "bg-slate-100"
          )}
        >
          <div
            className={cn(
              "aspect-square w-full overflow-hidden transition-transform translate-z-0 duration-200 border border-gray-200 rounded-md",
              photo.localSelected && "scale-90 rounded-md",
              isSelectionEnabled && "cursor-pointer"
            )}
            onClick={() => togglePhotoSelection(photo.id)}
          >
            {!loadedImages[photo.id] && (
              <div className="absolute inset-0 z-0">
                <Skeleton className="h-full w-full rounded-none" />
              </div>
            )}
            <Image
              src={photo.url}
              alt={`Photo ${photo.id}`}
              fill
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
              priority={index < 8}
              loading={index < 8 ? "eager" : "lazy"}
              className={cn(
                "object-contain pointer-events-none transition-opacity duration-300",
                loadedImages[photo.id] ? "opacity-100" : "opacity-0"
              )}
              onLoad={() => handleImageLoad(photo.id)}
              unoptimized
            />
            <PhotoDropdown photo={photo} />
            {photo.selected && (
              <div className="absolute bottom-2 right-2">
                <Badge className="font-light text-xs font-montserrat">
                  SELECTED
                </Badge>
              </div>
            )}
          </div>
          <div
            className={cn(
              "absolute top-[5%] left-[5%] -translate-x-1/4 -translate-y-1/4 rounded-full p-1 z-10 opacity-0 transition-all duration-200 bg-primary-foreground",
              isSelectionEnabled && "sm:group-hover:opacity-100",
              photo.localSelected &&
                "opacity-100 bg-primary/90 text-primary-foreground"
            )}
          >
            <Check className="h-6 w-6" />
          </div>
        </div>
      ))}
    </div>
  )
}
