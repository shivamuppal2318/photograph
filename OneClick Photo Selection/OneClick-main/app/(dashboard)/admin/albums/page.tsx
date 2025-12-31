"use client"

import { useState } from "react"
import { useQuery } from "@tanstack/react-query"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Button } from "@/components/ui/button"
import { Eye, Trash2, FolderOpen } from "lucide-react"
import { Loading } from "@/components/ui/loading"
import { fetchAlbums } from "@/lib/supabase/actions/albumActions"
import Link from "next/link"
import { format } from "date-fns"
import { DeleteAlbumDialog } from "@/components/albums/DeleteAlbumDialog"

export default function AlbumManagement() {
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false)
  const [albumToDelete, setAlbumToDelete] = useState<string | null>(null)

  const { data: albumsResponse, isLoading } = useQuery({
    queryKey: ["albums"],
    queryFn: fetchAlbums,
  })

  if (isLoading) return <Loading />

  const albums = albumsResponse?.success ? albumsResponse.data : []

  return (
    <Card className="h-full">
      <CardHeader>
        <div className="flex justify-between items-center">
          <CardTitle>Albums</CardTitle>
        </div>
      </CardHeader>
      <CardContent>
        {albums && albums.length === 0 ? (
          <div className="flex flex-col items-center justify-center p-12 bg-muted/30 rounded-lg border border-dashed mt-4">
            <FolderOpen className="h-12 w-12 text-muted-foreground mb-4" />
            <h3 className="text-xl font-medium mb-2">No albums available</h3>
            <p className="text-muted-foreground text-center max-w-md">
              There are currently no albums in the system. Albums will appear
              here once photographers create them.
            </p>
          </div>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Customer</TableHead>
                <TableHead>Code</TableHead>
                <TableHead>Download</TableHead>
                <TableHead>Selection</TableHead>
                <TableHead>Created</TableHead>
                <TableHead>Deletion</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {(albums || []).map((album) => (
                <TableRow key={album.id}>
                  <TableCell>{album.name}</TableCell>
                  <TableCell>{album.customer}</TableCell>
                  <TableCell>
                    <code className="bg-muted px-2 py-1 rounded-md font-mono">
                      {album.accessCode || "N/A"}
                    </code>
                  </TableCell>
                  <TableCell>{album.downloadEnabled ? "Yes" : "No"}</TableCell>
                  <TableCell>{album.selectionEnabled ? "Yes" : "No"}</TableCell>
                  <TableCell>
                    {album.createdAt &&
                      format(new Date(album.createdAt), "dd/MM/yy")}
                  </TableCell>
                  <TableCell>
                    {album.deletionDate &&
                      format(new Date(album.deletionDate), "dd/MM/yy")}
                  </TableCell>
                  <TableCell className="flex items-center">
                    <Button variant="ghost" size="sm" asChild>
                      <Link href={`/admin/albums/${album.id}`}>
                        <Eye className="h-4 w-4" />
                      </Link>
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => {
                        setAlbumToDelete(album.id)
                        setIsDeleteDialogOpen(true)
                      }}
                    >
                      <Trash2 className="h-4 w-4 text-red-500" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}

        {albumToDelete && (
          <DeleteAlbumDialog
            open={isDeleteDialogOpen}
            onOpenChange={setIsDeleteDialogOpen}
            albumId={albumToDelete}
          />
        )}
      </CardContent>
    </Card>
  )
}
