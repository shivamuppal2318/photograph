"use client"

import { useQuery } from "@tanstack/react-query"
import { Loading } from "@/components/ui/loading"
import { fetchFlipbook } from "@/lib/supabase/actions/flipbookActions"
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb"
import { ChevronLeft, ChevronRight, FolderIcon, Share2 } from "lucide-react"
import Link from "next/link"
import { useSession } from "@/providers/session-provider"
import { getPathPrefixByRole } from "@/lib/auth-utils"
import { CardFooter, CardHeader } from "@/components/ui/card"
import { Card } from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import { useRouter } from "next/navigation"
import "@/public/dflip/css/dflip.min.css"
import "@/public/dflip/css/themify-icons.min.css"
import { useEffect, useRef, useState, CSSProperties } from "react"
import { useIsMobile } from "@/hooks/use-mobile"
import { Button } from "@/components/ui/button"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import { ShareDialog } from "@/components/shared/ShareDialog"

declare global {
  interface Window {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    jQuery: any
    option_flipbook: {
      soundEnable: boolean
      allControls: string
      pageMode: number
    }
  }
}
const loadScript = (src: string): Promise<void> => {
  return new Promise((resolve, reject) => {
    const script = document.createElement("script")
    script.src = src
    script.onload = () => resolve()
    script.onerror = (e) => reject(e)
    document.head.appendChild(script)
  })
}

interface FlipbookPageProps {
  albumId: string
  flipbookId: string
}

export function FlipbookPage({ albumId, flipbookId }: FlipbookPageProps) {
  const router = useRouter()
  const scriptsLoadedRef = useRef(false)
  const containerRef = useRef<HTMLDivElement>(null)
  const isMobile = useIsMobile()
  const [isShareDialogOpen, setIsShareDialogOpen] = useState(false)
  // Set default dimensions to avoid 0x0 issue
  const [dimensions, setDimensions] = useState({
    width: window.innerHeight * 0.8,
    height: window.innerWidth * 0.8,
  })

  const { data: flipbook, isLoading: isFlipbookLoading } = useQuery({
    queryKey: ["flipbook", albumId, flipbookId],
    queryFn: () => fetchFlipbook({ flipbookId }),
  })

  const { session, isLoading: sessionLoading } = useSession()

  // Set dimensions based on container size
  useEffect(() => {
    if (!isMobile) return

    const calculateDimensions = () => {
      const container = containerRef.current
      if (!container) return
      const containerWidth = container.clientWidth
      const containerHeight = container.clientHeight

      setDimensions({
        width: containerHeight,
        height: containerWidth,
      })
    }
    // Calculate after a short delay to ensure container is rendered
    const initialTimer = setTimeout(() => {
      calculateDimensions()
    }, 100)

    // Also listen for resize events
    window.addEventListener("resize", calculateDimensions)

    return () => {
      clearTimeout(initialTimer)
      window.removeEventListener("resize", calculateDimensions)
    }
  }, [isMobile, flipbook])

  useEffect(() => {
    if (!flipbook || scriptsLoadedRef.current) return

    const loadScripts = async () => {
      try {
        window["option_flipbook"] = {
          soundEnable: false,
          allControls:
            "altPrev,pageNumber,altNext,zoomIn,zoomOut,fullScreen,more,startPage,endPage",
          pageMode: 2,
        }
        await loadScript("/dflip/js/libs/jquery.min.js")
        await loadScript("/dflip/js/dflip.min.js")
        scriptsLoadedRef.current = true
      } catch (error) {
        console.error("Error loading scripts:", error)
      }
    }

    loadScripts()
  }, [flipbook])

  if (isFlipbookLoading || sessionLoading || !session) return <Loading />
  if (!flipbook) return <div>Flipbook not found</div>

  const userRole = session.user.user_role
  const prefix = getPathPrefixByRole(userRole)

  // Set inline styles for the wrapper with guaranteed non-zero dimensions
  const wrapperStyle: CSSProperties = isMobile
    ? {
        position: "absolute",
        top: "50%",
        left: "50%",
        transform: "translate(-50%, -50%) rotate(90deg)",
        width: `${dimensions.width}px`,
        height: `${dimensions.height}px`,
      }
    : {}

  return (
    <div className="w-full h-full flex flex-col">
      <Card>
        <CardHeader className="pb-0">
          <div className="flex flex-col sm:flex-row sm:items-end gap-4 pb-0">
            <div className="flex items-center gap-2 sm:gap-4">
              <ChevronLeft
                className="h-4 w-4 cursor-pointer"
                onClick={() => router.back()}
              />
              <h1 className="text-2xl sm:text-4xl font-bold tracking-tight text-foreground whitespace-nowrap text-ellipsis overflow-hidden">
                {flipbook.name}
              </h1>
            </div>
            <div className="flex items-center">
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
                  <p>Share Flipbook</p>
                </TooltipContent>
              </Tooltip>
            </div>
          </div>
        </CardHeader>

        <CardFooter className="flex flex-col items-start">
          <Separator className="my-4" />
          <Breadcrumb>
            <BreadcrumbList className="text-xs">
              {(userRole === "admin" || userRole === "photographer") && (
                <>
                  <BreadcrumbItem>
                    <BreadcrumbLink asChild>
                      <Link
                        href={
                          userRole === "admin"
                            ? "/admin/albums"
                            : "/studio/albums"
                        }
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
                      userRole ? `/${prefix}/albums/${flipbook.albumId}` : ""
                    }
                    className="text-muted-foreground hover:text-primary transition-colors"
                  >
                    {flipbook.albumName}
                  </Link>
                </BreadcrumbLink>
              </BreadcrumbItem>
              <BreadcrumbSeparator>
                <ChevronRight className="h-3 w-3 text-muted-foreground/50" />
              </BreadcrumbSeparator>
              <BreadcrumbItem>
                <BreadcrumbPage className="text-primary font-medium">
                  {flipbook.name}
                </BreadcrumbPage>
              </BreadcrumbItem>
            </BreadcrumbList>
          </Breadcrumb>
        </CardFooter>
      </Card>
      <div className="py-4 flex-1 relative">
        <div className="absolute inset-0" ref={containerRef}>
          <div style={wrapperStyle}>
            {/* @ts-expect-error - source is not a valid prop */}
            <div className="_df_book" id="flipbook" source={flipbook.url} />
          </div>
        </div>
      </div>

      <ShareDialog
        open={isShareDialogOpen}
        onOpenChange={setIsShareDialogOpen}
        itemId={flipbookId}
        itemType="flipbook"
      />
    </div>
  )
}
