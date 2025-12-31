import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Book, PlusCircle, MoreVertical, Pencil, Trash2 } from "lucide-react"
import { Loading } from "@/components/ui/loading"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import Link from "next/link"
import { useQuery } from "@tanstack/react-query"

import { fetchFlipbooks } from "@/lib/supabase/actions/flipbookActions"
import { CreateFlipbookDialog } from "@/components/flipbooks/CreateFlipbookDialog"
import { DeleteFlipbookDialog } from "@/components/flipbooks/DeleteFlipbookDialog"
import { useSession } from "@/providers/session-provider"
import { Flipbook } from "@/app/types/flipbooks"
import { getPathPrefixByRole } from "@/lib/auth-utils"
import { fetchAlbumById } from "@/lib/supabase/actions/albumActions"
import { RenameFlipbookDialog } from "@/components/flipbooks/RenameFlipbookDialog"

interface AlbumFlipbooksProps {
  albumId: string
}

export function AlbumFlipbooks({ albumId }: AlbumFlipbooksProps) {
  const { session, isLoading: isSessionLoading } = useSession()

  const { data: flipbooks, isLoading: isFlipbooksLoading } = useQuery<
    Flipbook[]
  >({
    queryKey: ["flipbooks", albumId],
    queryFn: () => fetchFlipbooks({ albumId }),
  })

  const { data: albumResponse, isLoading: isAlbumLoading } = useQuery({
    queryKey: ["album", albumId],
    queryFn: () => fetchAlbumById(albumId),
  })
  const album = albumResponse?.data

  const [isCreateFlipbookDialogOpen, setIsCreateFlipbookDialogOpen] =
    useState(false)
  const [isDeleteFlipbookDialogOpen, setIsDeleteFlipbookDialogOpen] =
    useState(false)
  const [selectedFlipbookId, setSelectedFlipbookId] = useState<string | null>(
    null
  )
  const [isRenameFlipbookDialogOpen, setIsRenameFlipbookDialogOpen] =
    useState(false)
  const [flipbookToRename, setFlipbookToRename] = useState<{
    id: string
    name: string
  } | null>(null)

  const handleDeleteClick = (flipbookId: string) => {
    setSelectedFlipbookId(flipbookId)
    setIsDeleteFlipbookDialogOpen(true)
  }

  if (isSessionLoading || isFlipbooksLoading || isAlbumLoading)
    return <Loading />
  if (!flipbooks || !session || !album) return null

  const userRole = session.user.user_role
  const showActions = ["admin", "photographer", "lab"].includes(userRole)
  const prefix = getPathPrefixByRole(userRole)

  const hasReachedFlipbookLimit = flipbooks.length >= album.maxFlipbooks

  return (
    <div>
      <div className="flex items-center justify-between mb-4 text-lg">
        <h2 className="font-semibold">Flipbooks</h2>

        {showActions && (
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <div>
                  <Button
                    onClick={() => setIsCreateFlipbookDialogOpen(true)}
                    disabled={hasReachedFlipbookLimit}
                  >
                    <PlusCircle className="mr-2 h-4 w-4" />
                    Flipbook
                  </Button>
                </div>
              </TooltipTrigger>
              {hasReachedFlipbookLimit && (
                <TooltipContent>
                  <p>
                    Plan limit of {album.maxFlipbooks} flipbook
                    {album.maxFlipbooks === 1 ? "" : "s"} reached
                  </p>
                </TooltipContent>
              )}
            </Tooltip>
          </TooltipProvider>
        )}
      </div>

      {flipbooks.length ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {flipbooks.map((flipbook) => (
            <div
              key={flipbook.id}
              className="group relative transition-colors rounded-lg bg-accent hover:bg-secondary/30"
            >
              <Link
                href={`/${prefix}/albums/${albumId}/flipbooks/${flipbook.id}`}
                className="flex items-center gap-4 p-4"
              >
                <div className="p-2 rounded-lg border bg-background">
                  <Book className="h-6 w-6" />
                </div>
                <p className="font-medium leading-none">{flipbook.name}</p>
              </Link>
              {showActions && (
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="absolute right-2 top-2 h-8 w-8 hover:bg-transparent"
                    >
                      <MoreVertical className="h-4 w-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem
                      onClick={() => {
                        setFlipbookToRename({
                          id: flipbook.id,
                          name: flipbook.name,
                        })
                        setIsRenameFlipbookDialogOpen(true)
                      }}
                    >
                      <Pencil className="mr-2 h-4 w-4" /> Rename
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      className="text-destructive"
                      onClick={() => handleDeleteClick(flipbook.id)}
                    >
                      <Trash2 className="mr-2 h-4 w-4" /> Delete
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              )}
            </div>
          ))}
        </div>
      ) : (
        <div className="flex min-h-[200px] flex-col items-center justify-center rounded-lg border border-dashed">
          <div className="mx-auto flex max-w-[420px] flex-col items-center justify-center text-center">
            <Book className="h-10 w-10 text-muted-foreground" />
            <h3 className="mt-4 text-lg font-semibold">No flipbooks</h3>
            <p className="mb-4 mt-2 text-sm text-muted-foreground">
              Create flipbooks to showcase your photos
            </p>
            {showActions && (
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <div>
                      <Button
                        onClick={() => setIsCreateFlipbookDialogOpen(true)}
                        disabled={hasReachedFlipbookLimit}
                      >
                        <PlusCircle className="mr-2 h-4 w-4" />
                        New Flipbook
                      </Button>
                    </div>
                  </TooltipTrigger>
                  {hasReachedFlipbookLimit && (
                    <TooltipContent>
                      <p>
                        Plan limit of {album.maxFlipbooks} flipbooks per album
                        reached
                      </p>
                    </TooltipContent>
                  )}
                </Tooltip>
              </TooltipProvider>
            )}
          </div>
        </div>
      )}

      {/* Dialogs */}
      <CreateFlipbookDialog
        albumId={albumId}
        open={isCreateFlipbookDialogOpen}
        onOpenChange={setIsCreateFlipbookDialogOpen}
      />
      {selectedFlipbookId && (
        <DeleteFlipbookDialog
          open={isDeleteFlipbookDialogOpen}
          onOpenChange={setIsDeleteFlipbookDialogOpen}
          flipbookId={selectedFlipbookId}
        />
      )}
      {flipbookToRename && (
        <RenameFlipbookDialog
          flipbookId={flipbookToRename.id}
          currentName={flipbookToRename.name}
          open={isRenameFlipbookDialogOpen}
          onOpenChange={setIsRenameFlipbookDialogOpen}
        />
      )}
    </div>
  )
}
