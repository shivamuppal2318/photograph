import { useEffect, useMemo } from 'react'
import { useParams } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { supabase } from '../supabaseClient'
import { useToast } from '../providers/ToastProvider'
import { CommentsSheet } from '../components/CommentsSheet'
import { resolveVideoUrl } from '../utils/media'

type ReelWithProduct = {
  id: string
  video_path: string
  caption: string | null
  created_at: string
  product: {
    id: string
    title: string
    price: number
    description: string | null
  } | null
}

const fallbackReel: ReelWithProduct = {
  id: 'demo-1',
  video_path: 'https://storage.googleapis.com/coverr-main/mp4/Mt_Baker.mp4',
  caption: 'Demo reel preview',
  created_at: new Date().toISOString(),
  product: {
    id: 'demo-product',
    title: 'Sample Product',
    price: 29.99,
    description: 'This is a placeholder reel shown when no data is available.',
  },
}

export function ReelPage() {
  const { reelId } = useParams<{ reelId: string }>()
  const { pushToast } = useToast()

  const reelQuery = useQuery<ReelWithProduct | null, Error>({
    queryKey: ['reel', reelId],
    enabled: !!reelId,
    queryFn: async () => {
      const { data, error } = await supabase
        .from('reels')
        .select('id, video_path, caption, created_at, product:products(id, title, price, description)')
        .eq('id', reelId)
        .single()
      if (error) {
        throw error
      }
      return data as unknown as ReelWithProduct
    },
  })

  useEffect(() => {
    if (reelQuery.error) pushToast(reelQuery.error.message, 'error')
  }, [reelQuery.error, pushToast])

  const reel = useMemo(() => {
    if (reelQuery.data) return reelQuery.data
    if (reelQuery.isLoading) return null
    return fallbackReel
  }, [reelQuery.data, reelQuery.isLoading])

  if (reelQuery.isLoading && !reel) {
    return (
      <div className="p-6 space-y-4">
        <div className="h-64 rounded-2xl bg-white/5 animate-pulse" />
        <div className="h-4 w-1/2 rounded bg-white/5 animate-pulse" />
        <div className="h-3 w-1/3 rounded bg-white/5 animate-pulse" />
      </div>
    )
  }

  if (!reel) {
    return <div className="p-6 text-gray-300">Reel not found.</div>
  }

  const publicUrl = reel.id === 'demo-1' ? reel.video_path : resolveVideoUrl(reel.video_path)

  return (
    <div className="pb-12">
      <div className="mx-auto max-w-6xl p-4">
        <div className="grid gap-4 md:grid-cols-3">
          <div className="md:col-span-2 overflow-hidden rounded-2xl bg-black ring-1 ring-white/10">
            <video
              src={publicUrl}
              className="w-full max-h-[80vh] object-contain bg-black"
              controls
              muted
              loop
              playsInline
            />
          </div>
          <div className="flex flex-col gap-4">
            <div className="rounded-2xl bg-white/5 p-4 ring-1 ring-white/10">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-400">Reel</p>
                  <p className="text-lg font-semibold text-white">{reel.product?.title ?? 'Untitled product'}</p>
                </div>
              </div>
              {reel.caption ? <p className="mt-2 text-gray-200">{reel.caption}</p> : null}
              {reel.product?.description ? <p className="mt-2 text-sm text-gray-400">{reel.product.description}</p> : null}
              {reel.product ? (
                <p className="mt-1 text-sm text-brand-accent font-semibold">${Number(reel.product.price).toFixed(2)}</p>
              ) : null}
            </div>
            <CommentsSheet reelId={reel.id === 'demo-1' ? null : reel.id} open onClose={() => {}} inline />
          </div>
        </div>
      </div>
    </div>
  )
}
