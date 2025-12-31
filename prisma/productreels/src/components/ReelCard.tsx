import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { useIntersectionVideo } from '../hooks/useIntersectionVideo'
import type { Reel } from '../types'
import { resolveVideoUrl } from '../utils/media'

type Props = {
  reel: Reel & { isDemo?: boolean }
  onOpenComments: (reelId: string) => void
}

const currency = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' })

export function ReelCard({ reel, onOpenComments }: Props) {
  const { ref, isPlaying, togglePlay } = useIntersectionVideo()
  const [muted, setMuted] = useState(true)

  const publicUrl = useMemo(() => resolveVideoUrl(reel.video_path), [reel.video_path])

  return (
    <div className="relative h-screen w-full snap-start overflow-hidden rounded-3xl bg-gradient-to-b from-gray-900 via-black to-black shadow-2xl">
      <video
        ref={ref}
        src={publicUrl}
        className="h-full w-full object-cover"
        muted={muted}
        loop
        playsInline
        autoPlay
        preload="auto"
        onClick={togglePlay}
      />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />

      <div className="absolute inset-0 flex flex-col justify-between p-4 text-white">
        <div className="flex items-center justify-between text-sm text-white/80">
          <span className="rounded-full bg-black/50 px-3 py-1 backdrop-blur">{new Date(reel.created_at).toLocaleDateString()}</span>
          <div className="flex gap-2">
            <button
              type="button"
              className="btn-soft pointer-events-auto rounded-full bg-black/50 px-3 py-1 text-xs backdrop-blur"
              onClick={() => setMuted((v) => !v)}
            >
              {muted ? 'Unmute' : 'Mute'}
            </button>
            <button
              type="button"
              className="btn-soft pointer-events-auto rounded-full bg-black/50 px-3 py-1 text-xs backdrop-blur"
              onClick={togglePlay}
            >
              {isPlaying ? 'Pause' : 'Play'}
            </button>
          </div>
        </div>

        <div className="pointer-events-none space-y-3">
          <div className="pointer-events-auto mb-2 flex flex-wrap items-center gap-3">
            <div className="rounded-xl bg-black/60 px-4 py-3 backdrop-blur">
              <p className="text-xl font-semibold leading-tight">{reel.product.title}</p>
              <p className="text-sm text-white/80">{currency.format(Number(reel.product.price))}</p>
            </div>
            <Link
              to={`/p/${reel.product.id}`}
              className="btn-soft pointer-events-auto inline-flex items-center gap-1 rounded-full bg-brand-accent px-4 py-2 text-sm font-semibold text-white shadow-lg shadow-brand-accent/30 hover:-translate-y-[1px]"
            >
              View Product
            </Link>
          </div>
          {reel.caption ? (
            <p className="text-sm text-white/90 max-w-xl drop-shadow-[0_1px_4px_rgba(0,0,0,0.55)]">{reel.caption}</p>
          ) : null}
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              className="btn-soft pointer-events-auto inline-flex items-center gap-2 rounded-full bg-white/15 px-4 py-2 text-sm backdrop-blur hover:bg-white/20"
              onClick={() => onOpenComments(reel.id)}
            >
              💬 Comments
            </button>
            <Link
              to={`/reel/${reel.id}`}
              className="btn-soft pointer-events-auto inline-flex items-center gap-2 rounded-full bg-white/15 px-4 py-2 text-sm backdrop-blur hover:bg-white/20"
            >
              View Reel
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
