import { Navigate, useLocation } from 'react-router-dom'
import type { ReactNode } from 'react'
import { useAuth } from '../providers/AuthProvider'

type Props = {
  children: ReactNode
}

export function ProtectedRoute({ children }: Props) {
  const { user, loading } = useAuth()
  const location = useLocation()

  if (loading) return <div className="p-6 text-white">Checking session...</div>
  if (!user) return <Navigate to="/auth" state={{ from: location }} replace />
  return children
}
