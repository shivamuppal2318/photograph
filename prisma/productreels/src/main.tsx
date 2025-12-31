import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import './index.css'
import { AppLayout } from './App'
import { HomePage } from './pages/Home'
import { AuthPage } from './pages/AuthPage'
import { UploadPage } from './pages/UploadPage'
import { ProductPage } from './pages/ProductPage'
import { ReelPage } from './pages/ReelPage'
import { LandingPage } from './pages/LandingPage'
import { ArticlesPage } from './pages/ArticlesPage'
import { AuthProvider } from './providers/AuthProvider'
import { ProtectedRoute } from './components/ProtectedRoute'
import { ToastProvider } from './providers/ToastProvider'

const queryClient = new QueryClient()

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <ToastProvider>
          <BrowserRouter>
            <Routes>
              <Route element={<AppLayout />}>
                <Route index element={<LandingPage />} />
                <Route path="/reels" element={<HomePage />} />
                <Route path="/articles" element={<ArticlesPage />} />
                <Route path="/auth" element={<AuthPage />} />
                <Route
                  path="/upload"
                  element={
                    <ProtectedRoute>
                      <UploadPage />
                    </ProtectedRoute>
                  }
                />
                <Route path="/p/:productId" element={<ProductPage />} />
                <Route path="/reel/:reelId" element={<ReelPage />} />
              </Route>
            </Routes>
          </BrowserRouter>
        </ToastProvider>
      </AuthProvider>
    </QueryClientProvider>
  </React.StrictMode>,
)
