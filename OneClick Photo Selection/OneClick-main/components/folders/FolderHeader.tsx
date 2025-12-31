"use client"

import { Card, CardFooter, CardHeader } from "@/components/ui/card"
import { format, parseISO } from "date-fns"
import { useQuery } from "@tanstack/react-query"
import { fetchFolderData } from "@/lib/supabase/actions/folderActions"
import { Loading } from "../ui/loading"
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb"
import {
  Calendar,
  FolderIcon,
  ImageIcon,
  BookmarkIcon,
  ChevronRight,
  ChevronLeft,
} from "lucide-react"
import Link from "next/link"
import { Separator } from "@/components/ui/separator"
import { useSession } from "@/providers/session-provider"
import { useRouter } from "next/navigation"
import { getPathPrefixByRole } from "@/lib/auth-utils"
interface FolderHeaderProps {
  folderId: string
}

export function FolderHeader({ folderId }: FolderHeaderProps) {
  const router = useRouter()
  const { session, isLoading: sessionLoading } = useSession()

  const { data: folderDataRes, isLoading: isLoadingFolderData } = useQuery({
    queryKey: ["folder", folderId],
    queryFn: () => fetchFolderData(folderId),
  })

  if (isLoadingFolderData || sessionLoading) {
    return <Loading />
  }
  const folderData = folderDataRes?.data
  // Render error state
  if (!folderDataRes?.success || !folderData || !session) {
    return <></>
  }

  // Calculate the selection percentage
  const selectionPercentage = folderData.photosCount
    ? Math.round(
        (folderData.selectedPhotosCount / folderData.photosCount) * 100
      )
    : 0

  const userRole = session?.user?.user_role
  const prefix = getPathPrefixByRole(userRole)

  return (
    <Card>
      <CardHeader className="pb-0">
        <div className="flex flex-col sm:flex-row sm:items-end gap-4 pb-0">
          <div className="flex items-center sm:items-end gap-2 sm:gap-4">
            <ChevronLeft
              className="h-4 w-4 self-center cursor-pointer"
              onClick={() => router.back()}
            />
            <h1 className="text-2xl sm:text-4xl font-bold tracking-tight text-foreground">
              {folderData.name}
            </h1>
            {folderData.albumDate && (
              <div className="text-sm text-muted-foreground flex gap-1.5 items-center max-sm:ml-auto">
                <Calendar className="h-3.5 w-3.5" />
                <span>{format(parseISO(folderData.albumDate), "P")}</span>
              </div>
            )}
          </div>

          <div className="sm:ml-auto flex items-center max-sm:justify-between sm:gap-6 text-sm">
            <div className="flex items-center gap-2">
              <ImageIcon className="h-4.5 w-4.5 text-primary/70" />
              <div>
                <span className="font-semibold">{folderData.photosCount}</span>
                <span className="text-muted-foreground ml-1.5">photos</span>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <BookmarkIcon className="h-4.5 w-4.5 text-primary/70" />
              <div>
                <span className="font-semibold">
                  {folderData.selectedPhotosCount}
                </span>
                <span className="text-muted-foreground ml-1.5">selected</span>
                <span className="text-xs text-muted-foreground ml-1">
                  ({selectionPercentage}%)
                </span>
              </div>
            </div>
          </div>
        </div>
      </CardHeader>

      <CardFooter className="flex flex-col items-start">
        <Separator className="my-4" />

        <Breadcrumb>
          <BreadcrumbList className="text-xs">
            {userRole &&
              ["admin", "photographer", "lab"].includes(userRole) && (
                <>
                  <BreadcrumbItem>
                    <BreadcrumbLink asChild>
                      <Link
                        href={`/${prefix}/albums`}
                        className="text-muted-foreground hover:text-primary transition-colors flex items-center"
                      >
                        <FolderIcon className="h-3.5 w-3.5 mr-1" />
                        Albums
                      </Link>
                    </BreadcrumbLink>
                  </BreadcrumbItem>
                  <BreadcrumbSeparator>
                    <ChevronRight className="h-3 w-3 text-muted-foreground/50" />
                  </BreadcrumbSeparator>
                </>
              )}

            <BreadcrumbItem>
              <BreadcrumbLink asChild>
                <Link
                  href={
                    userRole ? `/${prefix}/albums/${folderData.albumId}` : ""
                  }
                  className="text-muted-foreground hover:text-primary transition-colors"
                >
                  {folderData.albumName}
                </Link>
              </BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator>
              <ChevronRight className="h-3 w-3 text-muted-foreground/50" />
            </BreadcrumbSeparator>
            <BreadcrumbItem>
              <BreadcrumbPage className="text-primary font-medium">
                {folderData.name}
              </BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
      </CardFooter>
    </Card>
  )
}
