import { useEffect, useMemo, useState } from 'react'
import { useParams } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { supabase } from '../supabaseClient'
import { useToast } from '../providers/ToastProvider'
import { CommentsSheet } from '../components/CommentsSheet'
import { resolveVideoUrl } from '../utils/media'

type ProductWithReels = {
  id: string
  title: string
  price: number
  description: string | null
  created_at: string
  seller_id: string
  reels: { id: string; video_path: string; caption: string | null; created_at: string }[]
}

const currency = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' })

export function ProductPage() {
  const { productId } = useParams<{ productId: string }>()
  const { pushToast } = useToast()
  const [activeReelId, setActiveReelId] = useState<string | null>(null)

  const productQuery = useQuery<ProductWithReels, Error>({
    queryKey: ['product', productId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('products')
        .select('id, title, price, description, seller_id, created_at, reels(id, video_path, caption, created_at)')
        .eq('id', productId)
        .single()
      if (error) throw error
      return data as unknown as ProductWithReels
    },
    enabled: !!productId,
  })

  useEffect(() => {
    if (productQuery.error) pushToast(productQuery.error.message, 'error')
  }, [productQuery.error, pushToast])

  const reels = useMemo(() => productQuery.data?.reels ?? [], [productQuery.data])

  if (productQuery.isLoading) {
    return (
      <div className="p-6 space-y-4">
        <div className="h-8 w-48 rounded bg-white/5 animate-pulse" />
        <div className="h-24 rounded bg-white/5 animate-pulse" />
      </div>
    )
  }

  if (!productQuery.data) {
    return (
      <div className="p-6 text-gray-300">
        Product not found. Try the reels feed for demos.
      </div>
    )
  }

  return (
    <div className="py-8 space-y-6">
      <div className="glass-card p-6 animate-float">
        <p className="text-xs uppercase tracking-[0.25em] text-gray-400">Product</p>
        <div className="mt-1 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <h1 className="text-3xl font-bold text-white">{productQuery.data.title}</h1>
          <p className="text-xl font-semibold text-brand-accent">{currency.format(Number(productQuery.data.price))}</p>
        </div>
        {productQuery.data.description ? <p className="mt-2 text-gray-200 leading-relaxed">{productQuery.data.description}</p> : null}
      </div>

      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-white">Reels</h2>
          <p className="text-xs text-gray-400">Tap to play and open comments</p>
        </div>
        {reels.length ? (
          reels.map((reel) => {
            const publicUrl = resolveVideoUrl(reel.video_path)
            return (
              <div key={reel.id} className="overflow-hidden rounded-2xl border border-white/10 bg-white/5 shadow-xl">
                <video src={publicUrl} className="w-full object-cover" controls muted loop playsInline />
                <div className="flex items-center justify-between p-4">
                  <div>
                    {reel.caption ? <p className="text-sm text-gray-100">{reel.caption}</p> : null}
                    <p className="text-xs text-gray-400">{new Date(reel.created_at).toLocaleString()}</p>
                  </div>
                  <button
                    className="rounded-full bg-brand-accent px-4 py-2 text-sm font-semibold text-white shadow-lg shadow-brand-accent/30 transition hover:-translate-y-[1px]"
                    onClick={() => setActiveReelId(reel.id)}
                  >
                    Comments
                  </button>
                </div>
              </div>
            )
          })
        ) : (
          <p className="text-sm text-gray-300">No reels linked yet.</p>
        )}
      </div>

      <CommentsSheet reelId={activeReelId} open={!!activeReelId} onClose={() => setActiveReelId(null)} />
    </div>
  )
}
