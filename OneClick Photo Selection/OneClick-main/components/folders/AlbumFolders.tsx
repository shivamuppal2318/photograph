import { useState } from "react"
import { Button } from "@/components/ui/button"
import {
  FolderIcon,
  PlusCircle,
  FolderOpen,
  MoreVertical,
  Pencil,
  Trash2,
} from "lucide-react"
import { Loading } from "@/components/ui/loading"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import Link from "next/link"
import { useQuery } from "@tanstack/react-query"

import { fetchFolders } from "@/lib/supabase/actions/folderActions"
import { CreateFolderDialog } from "@/components/folders/CreateFolderDialog"
import { DeleteFolderDialog } from "@/components/folders/DeleteFolderDialog"
import { RenameFolderDialog } from "@/components/folders/RenameFolderDialog"
import { useSession } from "@/providers/session-provider"
import type { Folder } from "@/app/types/folders"
import { getPathPrefixByRole } from "@/lib/auth-utils"

interface AlbumFoldersProps {
  albumId: string
}

export function AlbumFolders({ albumId }: AlbumFoldersProps) {
  const { session, isLoading: isSessionLoading } = useSession()

  const { data: foldersResponse, isLoading: isLoadingFolders } = useQuery({
    queryKey: ["album", albumId, "folders"],
    queryFn: () => fetchFolders(albumId),
  })

  const [isCreateFolderDialogOpen, setIsCreateFolderDialogOpen] =
    useState(false)
  const [isDeleteFolderDialogOpen, setIsDeleteFolderDialogOpen] =
    useState(false)
  const [isRenameFolderDialogOpen, setIsRenameFolderDialogOpen] =
    useState(false)
  const [folderToDelete, setFolderToDelete] = useState<Folder | null>(null)
  const [folderToRename, setFolderToRename] = useState<Folder | null>(null)

  if (isSessionLoading || isLoadingFolders) return <Loading />
  if (!foldersResponse?.success || !session) return <></>

  const folders = foldersResponse.data || []

  const userRole = session.user.user_role
  const prefix = getPathPrefixByRole(userRole)
  const showActions = ["admin", "photographer", "lab"].includes(userRole)

  return (
    <div>
      <div className="flex items-center justify-between mb-4 text-lg">
        <h2 className="font-semibold">Folders</h2>
        {showActions && (
          <Button onClick={() => setIsCreateFolderDialogOpen(true)}>
            <PlusCircle className="mr-2 h-4 w-4" />
            Folder
          </Button>
        )}
      </div>
      {folders.length ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {folders.map((folder) => (
            <div
              key={folder.id}
              className="group relative transition-colors rounded-lg bg-accent hover:bg-secondary/30"
            >
              <Link
                href={
                  userRole
                    ? `/${prefix}/albums/${albumId}/folders/${folder.id}`
                    : ""
                }
                className="flex items-center gap-4 p-4"
              >
                <div className="p-2 rounded-lg border bg-background">
                  <FolderIcon className="h-6 w-6" />
                </div>
                <div className="space-y-1">
                  <p className="font-medium leading-none">{folder.name}</p>
                  <p className="text-sm text-muted-foreground">
                    {folder.photosCount}{" "}
                    {folder.photosCount === 1 ? "image" : "images"}
                  </p>
                </div>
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
                        setFolderToRename(folder)
                        setIsRenameFolderDialogOpen(true)
                      }}
                    >
                      <Pencil className="mr-2 h-4 w-4" /> Rename
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      onClick={() => {
                        setFolderToDelete(folder)
                        setIsDeleteFolderDialogOpen(true)
                      }}
                      className="text-destructive"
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
            <FolderOpen className="h-10 w-10 text-muted-foreground" />
            <h3 className="mt-4 text-lg font-semibold">No folders</h3>
            <p className="mb-4 mt-2 text-sm text-muted-foreground">
              Create folders to organize your photos
            </p>
            {showActions && (
              <Button onClick={() => setIsCreateFolderDialogOpen(true)}>
                <PlusCircle className="mr-2 h-4 w-4" />
                New Folder
              </Button>
            )}
          </div>
        </div>
      )}

      {/* Dialogs */}
      <CreateFolderDialog
        albumId={albumId}
        isOpen={isCreateFolderDialogOpen}
        onOpenChange={setIsCreateFolderDialogOpen}
      />
      <DeleteFolderDialog
        folderToDelete={folderToDelete}
        isOpen={isDeleteFolderDialogOpen}
        onOpenChange={setIsDeleteFolderDialogOpen}
      />
      <RenameFolderDialog
        folderToRename={folderToRename}
        isOpen={isRenameFolderDialogOpen}
        onOpenChange={setIsRenameFolderDialogOpen}
      />
    </div>
  )
}
