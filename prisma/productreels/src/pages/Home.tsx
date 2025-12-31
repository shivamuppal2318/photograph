import { useEffect, useMemo, useRef, useState } from 'react'
import { useInfiniteQuery } from '@tanstack/react-query'
import { supabase } from '../supabaseClient'
import type { Reel } from '../types'
import { ReelCard } from '../components/ReelCard'
import { CommentsSheet } from '../components/CommentsSheet'
import { useToast } from '../providers/ToastProvider'

const PAGE_SIZE = 5
const now = Date.now()
const dummyReels: (Reel & { isDemo?: boolean })[] = [
  {
    id: 'demo-1',
    product_id: 'demo-product-1',
    video_path: 'https://storage.googleapis.com/coverr-main/mp4/Mt_Baker.mp4',
    caption: 'Adventure-ready jacket with stormproof seams.',
    created_at: new Date(now - 1 * 24 * 60 * 60 * 1000).toISOString(),
    product: {
      id: 'demo-product-1',
      seller_id: 'demo',
      title: 'Summit Shell Jacket',
      price: 129.99,
      description: 'Lightweight, weatherproof, and built for movement.',
      created_at: new Date(now - 1 * 24 * 60 * 60 * 1000).toISOString(),
    },
    isDemo: true,
  },
  {
    id: 'demo-2',
    product_id: 'demo-product-2',
    video_path: 'https://storage.googleapis.com/coverr-main/mp4/Footboys.mp4',
    caption: 'Low-profile trainers that feel like socks.',
    created_at: new Date(now - 2 * 24 * 60 * 60 * 1000).toISOString(),
    product: {
      id: 'demo-product-2',
      seller_id: 'demo',
      title: 'Glide Knit Sneakers',
      price: 89.5,
      description: 'Seamless knit, responsive foam, city-ready grip.',
      created_at: new Date(now - 2 * 24 * 60 * 60 * 1000).toISOString(),
    },
    isDemo: true,
  },
  {
    id: 'demo-3',
    product_id: 'demo-product-3',
    video_path: 'https://storage.googleapis.com/coverr-main/mp4/Drone%20Sequence.mp4',
    caption: 'Minimal desk setup for deep work.',
    created_at: new Date(now - 3 * 24 * 60 * 60 * 1000).toISOString(),
    product: {
      id: 'demo-product-3',
      seller_id: 'demo',
      title: 'Focus Desk Mat',
      price: 38,
      description: 'Non-slip base, cable cutout, soft-touch finish.',
      created_at: new Date(now - 3 * 24 * 60 * 60 * 1000).toISOString(),
    },
    isDemo: true,
  },
  {
    id: 'demo-4',
    product_id: 'demo-product-4',
    video_path: 'https://storage.googleapis.com/coverr-main/mp4/Working-Man.mp4',
    caption: 'Slim mechanical keyboard built for travel kits.',
    created_at: new Date(now - 4 * 24 * 60 * 60 * 1000).toISOString(),
    product: {
      id: 'demo-product-4',
      seller_id: 'demo',
      title: 'Traveler 60% Keyboard',
      price: 118,
      description: 'Hot-swap switches, gasket mount, USB-C, 70-hour battery.',
      created_at: new Date(now - 4 * 24 * 60 * 60 * 1000).toISOString(),
    },
    isDemo: true,
  },
  {
    id: 'demo-5',
    product_id: 'demo-product-5',
    video_path: 'https://storage.googleapis.com/coverr-main/mp4/Sunrise-Timelapse.mp4',
    caption: 'Portable LED panel with sunrise preset.',
    created_at: new Date(now - 5 * 24 * 60 * 60 * 1000).toISOString(),
    product: {
      id: 'demo-product-5',
      seller_id: 'demo',
      title: 'Daybreak Light Panel',
      price: 64,
      description: 'Bi-color LED, soft diffusion, USB-C charge, tripod mount.',
      created_at: new Date(now - 5 * 24 * 60 * 60 * 1000).toISOString(),
    },
    isDemo: true,
  },
  {
    id: 'demo-6',
    product_id: 'demo-product-6',
    video_path: 'https://storage.googleapis.com/coverr-main/mp4/Lake.mp4',
    caption: 'Insulated bottle with magnetic pour spout.',
    created_at: new Date(now - 6 * 24 * 60 * 60 * 1000).toISOString(),
    product: {
      id: 'demo-product-6',
      seller_id: 'demo',
      title: 'Everflow Flask',
      price: 42,
      description: '18/8 steel, leak-proof lid, cup-friendly silhouette.',
      created_at: new Date(now - 6 * 24 * 60 * 60 * 1000).toISOString(),
    },
    isDemo: true,
  },
]

export function HomePage() {
  const { pushToast } = useToast()
  const [activeReelId, setActiveReelId] = useState<string | null>(null)
  const loadMoreRef = useRef<HTMLDivElement | null>(null)

  const reelsQuery = useInfiniteQuery({
    queryKey: ['reels'],
    initialPageParam: 0,
    queryFn: async ({ pageParam = 0 }) => {
      const page = typeof pageParam === 'number' ? pageParam : 0
      const from = page * PAGE_SIZE
      const to = from + PAGE_SIZE - 1
      const { data, error } = await supabase
        .from('reels')
        .select('id, video_path, caption, created_at, product:products(id, title, price, description, seller_id, created_at)')
        .order('created_at', { ascending: false })
        .range(from, to)
      if (error) throw error
      return { items: (data as unknown as Reel[]) ?? [], nextPage: data && data.length === PAGE_SIZE ? page + 1 : undefined }
    },
    getNextPageParam: (last) => last.nextPage,
    retry: 1,
  })

  useEffect(() => {
    if (reelsQuery.error) pushToast(reelsQuery.error.message, 'error')
  }, [reelsQuery.error, pushToast])

  const reels = useMemo(() => {
    const pages = reelsQuery.data?.pages as { items: Reel[] }[] | undefined
    return pages?.flatMap((p) => p.items) ?? []
  }, [reelsQuery.data])

  useEffect(() => {
    if (!reelsQuery.hasNextPage || reelsQuery.isFetchingNextPage) return
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) reelsQuery.fetchNextPage()
      },
      { threshold: 0.6 },
    )
    const node = loadMoreRef.current
    if (node) observer.observe(node)
    return () => observer.disconnect()
  }, [reelsQuery.hasNextPage, reelsQuery.isFetchingNextPage, reelsQuery.fetchNextPage])

  return (
    <div className="scroll-snap-y h-screen overflow-y-auto -mx-4 sm:mx-0">
      {reelsQuery.isLoading ? (
        <div className="flex h-screen flex-col justify-center space-y-4 px-6">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="h-56 rounded-2xl bg-white/5 animate-pulse" />
          ))}
        </div>
      ) : reels.length ? (
        reels.map((reel) => (
          <ReelCard
            key={reel.id}
            reel={reel}
            onOpenComments={(id) => {
              if ((reel as Reel & { isDemo?: boolean }).isDemo) return
              setActiveReelId(id)
            }}
          />
        ))
      ) : (
        dummyReels.map((reel) => (
          <ReelCard
            key={reel.id}
            reel={reel}
            onOpenComments={(id) => {
              if (reel.isDemo) return
              setActiveReelId(id)
            }}
          />
        ))
      )}

      <div ref={loadMoreRef} className="h-10" />
      <CommentsSheet reelId={activeReelId} open={!!activeReelId} onClose={() => setActiveReelId(null)} />
    </div>
  )
}
