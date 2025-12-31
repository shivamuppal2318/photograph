import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { CopyIcon } from "@radix-ui/react-icons"
import QRCode from "react-qr-code"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { getBaseUrl } from "@/lib/utils"
import useMutation from "@/hooks/useMutation"
import {
  shareAlbumViaEmail,
  shareAlbumViaWhatsapp,
  shareFlipbookViaEmail,
  shareFlipbookViaWhatsapp,
} from "@/app/actions/notifyActions"
import { MailIcon, Loader2, MessageCircleIcon } from "lucide-react"
import { useQuery } from "@tanstack/react-query"
import { fetchAlbumById } from "@/lib/supabase/actions/albumActions"
import { fetchFlipbook } from "@/lib/supabase/actions/flipbookActions"

interface ShareDialogProps {
  itemId: string
  itemType: "album" | "flipbook"
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function ShareDialog({
  itemId,
  itemType,
  open,
  onOpenChange,
}: ShareDialogProps) {
  const baseUrl = getBaseUrl()

  // Fetch flipbook data if itemType is flipbook
  const { data: flipbookData, isLoading: isLoadingFlipbook } = useQuery({
    queryKey: ["flipbook", itemType === "flipbook" ? itemId : null],
    queryFn: () => fetchFlipbook({ flipbookId: itemId }),
    enabled: itemType === "flipbook" && open,
  })
  const flipbook = flipbookData

  // Derive albumId from the item type and flipbook data
  const albumId = itemType === "album" ? itemId : flipbook?.albumId

  // Fetch album data with the appropriate ID
  const { data: albumData, isLoading: isLoadingAlbum } = useQuery({
    queryKey: ["album", albumId],
    queryFn: () => fetchAlbumById(albumId || ""),
    enabled: !!albumId && open,
  })
  const album = albumData?.data

  // Generate URL based on item type
  let itemUrl = ""
  let accessCode = ""
  if (itemType === "album" && album) {
    itemUrl = `${baseUrl}/guest/albums/${itemId}`
    accessCode = album.accessCode
  } else if (itemType === "flipbook" && flipbook && album) {
    itemUrl = `${baseUrl}/guest/albums/${flipbook.albumId}/flipbooks/${itemId}`
    accessCode = album.accessCode
  }

  const emailShareMutation = useMutation(
    itemType === "album" ? shareAlbumViaEmail : shareFlipbookViaEmail
  )
  const whatsappShareMutation = useMutation(
    itemType === "album" ? shareAlbumViaWhatsapp : shareFlipbookViaWhatsapp
  )

  const handleEmailShare = () => {
    emailShareMutation.mutate(itemId)
  }

  const handleWhatsappShare = () => {
    whatsappShareMutation.mutate(itemId)
  }

  const itemTypeCapitalized =
    itemType.charAt(0).toUpperCase() + itemType.slice(1)

  const isLoading =
    (itemType === "album" && isLoadingAlbum) ||
    (itemType === "flipbook" && (isLoadingFlipbook || isLoadingAlbum))

  const hasData =
    (itemType === "album" && album) ||
    (itemType === "flipbook" && flipbook && album)

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Share {itemTypeCapitalized}</DialogTitle>
          <DialogDescription>
            Share this {itemType} with your client
          </DialogDescription>
        </DialogHeader>
        {isLoading ? (
          <div className="flex justify-center p-8">
            <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
          </div>
        ) : hasData ? (
          <div className="grid gap-4">
            <div className="flex justify-center">
              <QRCode value={itemUrl} />
            </div>
            <div className="flex items-center space-x-2">
              <Input value={itemUrl} readOnly />
              <Button
                size="icon"
                onClick={() => navigator.clipboard.writeText(itemUrl)}
              >
                <CopyIcon />
              </Button>
            </div>
            {accessCode && (
              <div className="flex flex-col">
                <h3 className="font-semibold">Access Code</h3>
                <div className="flex items-center justify-between">
                  <p className="text-2xl tracking-wider font-mono">
                    {accessCode}
                  </p>
                  <Button
                    size="icon"
                    onClick={() => navigator.clipboard.writeText(accessCode)}
                    variant="ghost"
                  >
                    <CopyIcon />
                  </Button>
                </div>
              </div>
            )}
            <Button
              onClick={handleWhatsappShare}
              disabled={whatsappShareMutation.isPending}
            >
              {whatsappShareMutation.isPending ? (
                <Loader2 className="mr-2 animate-spin" />
              ) : (
                <MessageCircleIcon className="mr-2" />
              )}
              Share via WhatsApp
            </Button>
            <Button
              onClick={handleEmailShare}
              disabled={emailShareMutation.isPending}
            >
              {emailShareMutation.isPending ? (
                <Loader2 className="mr-2 animate-spin" />
              ) : (
                <MailIcon className="mr-2" />
              )}
              Share via Email
            </Button>
          </div>
        ) : (
          <div className="text-center p-4 text-muted-foreground">
            Could not load {itemType} data
          </div>
        )}
      </DialogContent>
    </Dialog>
  )
}
