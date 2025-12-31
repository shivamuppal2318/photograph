import { useEffect, useMemo, useState } from 'react'
import { useInfiniteQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { supabase } from '../supabaseClient'
import { useAuth } from '../providers/AuthProvider'
import { useToast } from '../providers/ToastProvider'
import type { Comment } from '../types'

const PAGE_SIZE = 50

type Props = {
  reelId: string | null
  open: boolean
  onClose: () => void
  inline?: boolean
}

export function CommentsSheet({ reelId, open, onClose, inline = false }: Props) {
  const { user } = useAuth()
  const { pushToast } = useToast()
  const queryClient = useQueryClient()
  const [text, setText] = useState('')

  const enabled = open && !!reelId

  const commentsQuery = useInfiniteQuery({
    queryKey: ['comments', reelId],
    enabled,
    initialPageParam: 0,
    queryFn: async ({ pageParam }) => {
      const from = pageParam * PAGE_SIZE
      const to = from + PAGE_SIZE - 1
      const { data, error } = await supabase
        .from('comments')
        .select('*')
        .eq('reel_id', reelId)
        .order('created_at', { ascending: false })
        .range(from, to)

      if (error) throw error
      return { items: (data as Comment[]) ?? [], nextPage: data && data.length === PAGE_SIZE ? pageParam + 1 : undefined }
    },
    getNextPageParam: (last) => last.nextPage,
  })

  const comments = useMemo(() => commentsQuery.data?.pages.flatMap((p) => p.items) ?? [], [commentsQuery.data])

  useEffect(() => {
    if (!enabled || !reelId) return
    const channel = supabase
      .channel(`comments-${reelId}`)
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'comments', filter: `reel_id=eq.${reelId}` },
        (payload) => {
          queryClient.setQueryData(
            ['comments', reelId],
            (existing: typeof commentsQuery.data) =>
              existing
                ? {
                    pageParams: existing.pageParams,
                    pages: [{ items: [payload.new as Comment, ...(existing.pages[0]?.items ?? [])] }, ...existing.pages.slice(1)],
                  }
                : existing,
          )
        },
      )
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [enabled, reelId, queryClient, commentsQuery.data])

  const addComment = useMutation({
    mutationFn: async () => {
      if (!user) throw new Error('Login required')
      const { data, error } = await supabase
        .from('comments')
        .insert({ reel_id: reelId, text, user_id: user.id })
        .select()
        .single()
      if (error) throw error
      return data as Comment
    },
    onSuccess: (comment) => {
      setText('')
      queryClient.setQueryData(['comments', reelId], (existing: typeof commentsQuery.data) => {
        if (!existing) return { pageParams: [0], pages: [{ items: [comment] }] }
        return { pageParams: existing.pageParams, pages: [{ items: [comment, ...(existing.pages[0]?.items ?? [])] }, ...existing.pages.slice(1)] }
      })
    },
    onError: (err: Error) => pushToast(err.message, 'error'),
  })

  const deleteComment = useMutation({
    mutationFn: async (id: string) => {
      if (!user) throw new Error('Login required')
      const { error } = await supabase.from('comments').delete().eq('id', id)
      if (error) throw error
    },
    onSuccess: (_data, id) => {
      queryClient.setQueryData(['comments', reelId], (existing: typeof commentsQuery.data) => {
        if (!existing) return existing
        return {
          pageParams: existing.pageParams,
          pages: existing.pages.map((page) => ({ items: page.items.filter((c) => c.id !== id) })),
        }
      })
    },
    onError: (err: Error) => pushToast(err.message, 'error'),
  })

  if (!open) return null

  const containerClasses = inline
    ? 'rounded-2xl bg-gray-900 p-4 shadow-2xl ring-1 ring-white/10 h-full flex flex-col'
    : 'max-h-[70vh] w-full rounded-t-3xl bg-gray-900 p-4 shadow-2xl ring-1 ring-white/10'

  const content = (
    <div className={containerClasses}>
      <div className="mb-3 flex items-center justify-between">
        <h3 className="text-lg font-semibold">Comments</h3>
        {!inline ? (
          <button className="text-sm text-gray-300 hover:text-white" onClick={onClose}>
            Close
          </button>
        ) : null}
      </div>

      <div className="space-y-2 overflow-y-auto pb-3 flex-1">
        {commentsQuery.isLoading ? (
          <div className="space-y-2">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="h-10 rounded bg-white/5 animate-pulse" />
            ))}
          </div>
        ) : comments.length ? (
          comments.map((comment) => (
            <div key={comment.id} className="rounded-xl bg-white/5 px-3 py-2">
              <div className="flex items-center justify-between text-xs text-gray-400">
                <span>{new Date(comment.created_at).toLocaleString()}</span>
                {user?.id === comment.user_id ? (
                  <button
                    className="text-red-400 hover:text-red-300"
                    onClick={() => deleteComment.mutate(comment.id)}
                    disabled={deleteComment.isPending}
                  >
                    Delete
                  </button>
                ) : null}
              </div>
              <p className="text-sm text-gray-100">{comment.text}</p>
            </div>
          ))
        ) : (
          <p className="text-sm text-gray-400">No comments yet.</p>
        )}
        {commentsQuery.hasNextPage ? (
          <button
            className="w-full rounded-lg border border-white/10 px-3 py-2 text-sm text-white"
            onClick={() => commentsQuery.fetchNextPage()}
            disabled={commentsQuery.isFetchingNextPage}
          >
            {commentsQuery.isFetchingNextPage ? 'Loading...' : 'Load more'}
          </button>
        ) : null}
      </div>

      <form
        className="mt-2 flex items-center gap-2"
        onSubmit={(e) => {
          e.preventDefault()
          if (!text.trim()) return
          addComment.mutate()
        }}
      >
        <input
          type="text"
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder={user ? 'Add a comment' : 'Log in to comment'}
          disabled={!user}
          className="flex-1 rounded-lg bg-white/10 px-3 py-2 text-sm text-white placeholder:text-gray-500 focus:outline-none focus:ring-2 focus:ring-brand-accent"
        />
        <button
          type="submit"
          disabled={!user || addComment.isPending}
          className="rounded-lg bg-brand-accent px-4 py-2 text-sm font-semibold text-white disabled:opacity-60"
        >
          Post
        </button>
      </form>
    </div>
  )

  if (inline) return content

  return (
    <div className="fixed inset-0 z-40 flex flex-col justify-end bg-black/40 backdrop-blur-sm" onClick={onClose}>
      <div onClick={(e) => e.stopPropagation()}>{content}</div>
    </div>
  )
}
