import { Link, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from './providers/AuthProvider'
import { AUTHOR_APP_URL } from './utils/authorAppUrl'

export function AppLayout() {
  const { user, signOut } = useAuth()
  const location = useLocation()

  return (
    <div className="min-h-screen text-white">
      <header className="sticky top-0 z-30 border-b border-white/10 bg-gradient-to-r from-gray-950/90 via-gray-900/75 to-gray-950/90 backdrop-blur">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3">
          <Link to="/" className="flex items-center gap-2 text-lg font-black tracking-tight">
            <span className="header-glow flex h-9 w-9 items-center justify-center rounded-xl bg-white/10 text-brand-accent">PR</span>
            <span className="hidden sm:inline">ProductReels</span>
          </Link>
          <div className="flex items-center gap-4 text-sm">
            <nav className="hidden sm:flex items-center gap-3 text-gray-200">
              <Link to="/reels" className="hover:text-white">
                Reels
              </Link>
              <a href={AUTHOR_APP_URL} className="hover:text-white">
                Articles
              </a>
            </nav>
            <Link
              to="/reels"
              className="btn-soft rounded-full border border-brand-accent/60 bg-brand-accent/15 px-3 py-1.5 font-semibold text-brand-accent hover:bg-brand-accent/25"
            >
              Reels
            </Link>
            <Link
              to="/upload"
              className="btn-soft rounded-full border border-white/20 bg-white/10 px-3 py-1.5 font-semibold text-white hover:bg-white/20"
            >
              Upload
            </Link>
            {user ? (
              <>
                <span className="hidden max-w-[180px] truncate text-gray-300 sm:inline">{user.email}</span>
                <button
                  onClick={() => signOut()}
                  className="btn-soft rounded-full bg-white/10 px-3 py-1.5 hover:bg-white/20"
                >
                  Sign out
                </button>
              </>
            ) : (
              <Link
                to="/auth"
                state={{ from: location }}
                className="btn-soft rounded-full bg-brand-accent px-3 py-1.5 font-semibold text-white shadow-lg shadow-brand-accent/30 hover:-translate-y-[1px]"
              >
                Log in
              </Link>
            )}
          </div>
        </div>
      </header>
      <div className="mx-auto max-w-5xl px-4">
        <Outlet />
      </div>
    </div>
  )
}
