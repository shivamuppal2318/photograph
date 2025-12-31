import { useState } from 'react'
import type { FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '../supabaseClient'
import { useAuth } from '../providers/AuthProvider'
import { useToast } from '../providers/ToastProvider'

const MAX_SIZE = 50 * 1024 * 1024
const ALLOWED_TYPES = ['video/mp4', 'video/webm']

export function UploadPage() {
  const imageKitConfig = {
    urlEndpoint: import.meta.env.VITE_IMAGEKIT_URL_ENDPOINT as string | undefined,
    publicKey: import.meta.env.VITE_IMAGEKIT_PUBLIC_KEY as string | undefined,
    authEndpoint: import.meta.env.VITE_IMAGEKIT_AUTH_ENDPOINT as string | undefined,
  }
  const useImageKit = !!(imageKitConfig.urlEndpoint && imageKitConfig.publicKey && imageKitConfig.authEndpoint)

  const { user } = useAuth()
  const { pushToast } = useToast()
  const navigate = useNavigate()

  const [title, setTitle] = useState('')
  const [price, setPrice] = useState('')
  const [description, setDescription] = useState('')
  const [caption, setCaption] = useState('')
  const [file, setFile] = useState<File | null>(null)
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    if (!user) return
    if (!file) {
      pushToast('Please add a video', 'error')
      return
    }
    if (!ALLOWED_TYPES.includes(file.type)) {
      pushToast('Video must be mp4 or webm', 'error')
      return
    }
    if (file.size > MAX_SIZE) {
      pushToast('Video must be under 50MB', 'error')
      return
    }

    setLoading(true)
    try {
      const sanitizedName = file.name.replace(/\s+/g, '_')
      let videoPath = `${user.id}/${Date.now()}-${sanitizedName}`

      if (useImageKit) {
        // Request signature from your auth endpoint
        const sigRes = await fetch(imageKitConfig.authEndpoint!)
        if (!sigRes.ok) throw new Error('Failed to get ImageKit auth params')
        const { signature, expire, token } = (await sigRes.json()) as {
          signature: string
          expire: string
          token: string
        }

        const formData = new FormData()
        formData.append('file', file)
        formData.append('fileName', sanitizedName)
        formData.append('publicKey', imageKitConfig.publicKey!)
        formData.append('signature', signature)
        formData.append('expire', expire)
        formData.append('token', token)
        formData.append('folder', `/reels/${user.id}`)

        const uploadRes = await fetch('https://upload.imagekit.io/api/v1/files/upload', {
          method: 'POST',
          body: formData,
        })
        if (!uploadRes.ok) {
          const errText = await uploadRes.text()
          throw new Error(`ImageKit upload failed: ${errText}`)
        }
        const data = (await uploadRes.json()) as { url: string }
        videoPath = data.url
      } else {
        const { error: uploadError } = await supabase.storage.from('reels').upload(videoPath, file)
        if (uploadError) throw uploadError
      }

      const { data: product, error: productError } = await supabase
        .from('products')
        .insert({
          seller_id: user.id,
          title,
          price: Number(price),
          description,
        })
        .select()
        .single()
      if (productError) throw productError

      const { error: reelError } = await supabase.from('reels').insert({
        product_id: product.id,
        video_path: videoPath,
        caption,
      })
      if (reelError) throw reelError

      pushToast('Upload complete', 'success')
      navigate('/reels')
    } catch (err) {
      pushToast((err as Error).message, 'error')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs uppercase tracking-[0.25em] text-gray-400">Creator</p>
          <h1 className="text-3xl font-bold text-white">Upload a Product Reel</h1>
          <p className="text-sm text-gray-400">Only mp4 or webm up to 50MB.</p>
        </div>
        <div className="hidden sm:block rounded-2xl bg-white/5 px-4 py-2 text-xs text-white/80 ring-1 ring-white/10">
          Tip: keep videos short (10-20s) for best engagement.
        </div>
      </div>

      <form className="mt-6 space-y-5 glass-card p-6 animate-float" onSubmit={handleSubmit}>
        <div className="grid gap-4 md:grid-cols-2">
          <div>
            <label className="text-sm text-gray-300">Title</label>
            <input
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="mt-1 w-full rounded-xl bg-white/10 px-3 py-2 text-white ring-1 ring-white/10 focus:outline-none focus:ring-2 focus:ring-brand-accent"
            />
          </div>
          <div>
            <label className="text-sm text-gray-300">Price (USD)</label>
            <input
              required
              type="number"
              min="0"
              step="0.01"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              className="mt-1 w-full rounded-xl bg-white/10 px-3 py-2 text-white ring-1 ring-white/10 focus:outline-none focus:ring-2 focus:ring-brand-accent"
            />
          </div>
        </div>
        <div>
          <label className="text-sm text-gray-300">Description</label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="mt-1 w-full rounded-xl bg-white/10 px-3 py-2 text-white ring-1 ring-white/10 focus:outline-none focus:ring-2 focus:ring-brand-accent"
          />
        </div>
        <div>
          <label className="text-sm text-gray-300">Caption</label>
          <input
            value={caption}
            onChange={(e) => setCaption(e.target.value)}
            className="mt-1 w-full rounded-xl bg-white/10 px-3 py-2 text-white ring-1 ring-white/10 focus:outline-none focus:ring-2 focus:ring-brand-accent"
          />
        </div>
        <div>
          <label className="text-sm text-gray-300">Video File</label>
          <input
            required
            type="file"
            accept="video/mp4,video/webm"
            onChange={(e) => setFile(e.target.files?.[0] ?? null)}
            className="mt-1 block w-full cursor-pointer text-sm text-white file:mr-4 file:rounded-full file:border-0 file:bg-brand-accent file:px-4 file:py-2 file:text-sm file:font-semibold file:text-white hover:file:bg-brand-accent/90"
          />
        </div>
        <button
          type="submit"
          disabled={loading}
          className="btn-soft w-full rounded-xl bg-brand-accent px-4 py-3 text-sm font-semibold text-white shadow-lg shadow-brand-accent/30 hover:-translate-y-[1px] disabled:opacity-60"
        >
          {loading ? 'Uploading...' : 'Upload'}
        </button>
      </form>
    </div>
  )
}
