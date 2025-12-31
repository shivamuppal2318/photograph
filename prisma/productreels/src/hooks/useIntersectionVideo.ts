import { useEffect, useRef, useState } from 'react'

export function useIntersectionVideo() {
  const ref = useRef<HTMLVideoElement | null>(null)
  const [isPlaying, setIsPlaying] = useState(false)

  useEffect(() => {
    const el = ref.current
    if (!el) return

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          el.play().then(() => setIsPlaying(true)).catch(() => {})
        } else {
          el.pause()
          setIsPlaying(false)
        }
      },
      { threshold: 0.65 },
    )

    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  const togglePlay = () => {
    const el = ref.current
    if (!el) return
    if (el.paused) {
      el.play().then(() => setIsPlaying(true)).catch(() => {})
    } else {
      el.pause()
      setIsPlaying(false)
    }
  }

  return { ref, isPlaying, togglePlay }
}
