import { supabase } from '../supabaseClient'

export function resolveVideoUrl(videoPath: string) {
  if (/^https?:\/\//i.test(videoPath)) return videoPath
  return supabase.storage.from('reels').getPublicUrl(videoPath).data.publicUrl
}
