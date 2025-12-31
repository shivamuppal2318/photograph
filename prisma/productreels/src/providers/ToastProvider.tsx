import { createContext, useContext, useMemo, useState } from 'react'
import type { PropsWithChildren } from 'react'

type Toast = { id: number; message: string; type?: 'error' | 'success' }
type ToastContextValue = {
  pushToast: (message: string, type?: Toast['type']) => void
}

const ToastContext = createContext<ToastContextValue | undefined>(undefined)

export function ToastProvider({ children }: PropsWithChildren) {
  const [toasts, setToasts] = useState<Toast[]>([])

  const pushToast = (message: string, type?: Toast['type']) => {
    setToasts((prev) => [...prev, { id: Date.now(), message, type }])
    setTimeout(() => {
      setToasts((prev) => prev.slice(1))
    }, 3500)
  }

  const value = useMemo(() => ({ pushToast }), [])

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div className="fixed inset-x-0 top-4 z-50 flex flex-col items-center space-y-2 px-4">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className={`toast-enter w-full max-w-sm rounded-lg px-4 py-3 text-sm shadow-lg ${
              toast.type === 'error'
                ? 'bg-red-500/90 text-white'
                : 'bg-gray-900/90 text-gray-50 ring-1 ring-white/10'
            }`}
          >
            {toast.message}
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  )
}

export function useToast() {
  const ctx = useContext(ToastContext)
  if (!ctx) throw new Error('useToast must be used within ToastProvider')
  return ctx
}
