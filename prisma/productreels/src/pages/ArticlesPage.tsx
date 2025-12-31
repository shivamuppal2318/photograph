import { useEffect } from 'react'
import { AUTHOR_APP_URL } from '../utils/authorAppUrl'

export function ArticlesPage() {
  useEffect(() => {
    window.location.href = AUTHOR_APP_URL
  }, [])

  return (
    <div className="mx-auto max-w-3xl px-4 py-24 text-center space-y-4">
      <p className="text-xs uppercase tracking-[0.25em] text-gray-400">Articles</p>
      <h1 className="text-3xl font-bold text-white">Redirecting to the publish app</h1>
      <p className="text-gray-300">
        If you&apos;re not redirected automatically,{' '}
        <a href={AUTHOR_APP_URL} className="text-brand-accent underline">
          click here to open the author app
        </a>
        .
      </p>
    </div>
  )
}
