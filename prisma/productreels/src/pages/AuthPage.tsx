import { useState } from 'react'
import type { FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../providers/AuthProvider'
import { useToast } from '../providers/ToastProvider'

export function AuthPage() {
  const { signIn, signUp } = useAuth()
  const { pushToast } = useToast()
  const navigate = useNavigate()
  const [mode, setMode] = useState<'login' | 'signup'>('login')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setLoading(true)
    try {
      if (mode === 'login') {
        await signIn(email, password)
      } else {
        await signUp(email, password)
      }
      navigate('/reels')
      pushToast(mode === 'login' ? 'Welcome back!' : 'Account created, you are signed in.')
    } catch (err) {
      pushToast((err as Error).message, 'error')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="mx-auto flex min-h-screen max-w-lg flex-col justify-center px-6">
      <div className="glass-card p-8 shadow-2xl animate-float">
        <div className="mb-6 flex items-center justify-between">
          <div>
            <p className="text-xs uppercase tracking-[0.25em] text-gray-400">Welcome</p>
            <h1 className="text-3xl font-bold text-white">{mode === 'login' ? 'Log in' : 'Create account'}</h1>
          </div>
          <button
            className="text-sm text-brand-accent underline decoration-2 underline-offset-4"
            onClick={() => setMode((prev) => (prev === 'login' ? 'signup' : 'login'))}
          >
            {mode === 'login' ? 'Sign up' : 'Have an account? Log in'}
          </button>
        </div>
        <form className="space-y-4" onSubmit={handleSubmit}>
          <div>
            <label className="text-sm text-gray-300">Email</label>
            <input
              required
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="mt-1 w-full rounded-xl bg-white/10 px-3 py-2 text-white ring-1 ring-white/10 focus:outline-none focus:ring-2 focus:ring-brand-accent"
            />
          </div>
          <div>
            <label className="text-sm text-gray-300">Password</label>
            <input
              required
              minLength={6}
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="mt-1 w-full rounded-xl bg-white/10 px-3 py-2 text-white ring-1 ring-white/10 focus:outline-none focus:ring-2 focus:ring-brand-accent"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="btn-soft w-full rounded-xl bg-brand-accent px-4 py-3 text-center text-sm font-semibold text-white shadow-lg shadow-brand-accent/30 hover:-translate-y-[1px] disabled:opacity-60"
          >
            {loading ? 'Submitting...' : mode === 'login' ? 'Log in' : 'Sign up'}
          </button>
        </form>
      </div>
    </div>
  )
}
