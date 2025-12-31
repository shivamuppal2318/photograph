import { Button } from "@/components/ui/button"
import { FolderPlus, PlusCircle } from "lucide-react"

interface EmptyAlbumStateProps {
  onCreateAlbum: () => void
}

export function EmptyAlbumState({ onCreateAlbum }: EmptyAlbumStateProps) {
  return (
    <div className="flex flex-col items-center justify-center p-12 bg-muted/30 rounded-lg border border-dashed mt-4">
      <FolderPlus className="h-12 w-12 text-muted-foreground mb-4" />
      <h3 className="text-xl font-medium mb-2">No albums yet</h3>
      <p className="text-muted-foreground text-center mb-6">
        Create your first album to start organizing your photos for clients
      </p>

      <Button className="flex items-center gap-2" onClick={onCreateAlbum}>
        <PlusCircle className="h-4 w-4" />
        Create Your First Album
      </Button>
    </div>
  )
}
