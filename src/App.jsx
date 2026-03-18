import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import { useAuth } from './hooks/useAuth'
import ProtectedRoute from './components/shared/ProtectedRoute'
import Onboarding from './pages/Onboarding'
import Home from './pages/Home'
import ContentResult from './pages/ContentResult'
import PosterGenerator from './pages/PosterGenerator'
import History from './pages/History'
import BusinessProfile from './pages/BusinessProfile'
import Settings from './pages/Settings'

const App = () => {
  const { user, loading } = useAuth()

  if (loading) return (
    <div className="flex items-center justify-center min-h-screen bg-navy">
      <div className="flex flex-col items-center gap-4">
        <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin" />
        <p className="text-white/50 text-sm">Loading Dukaan AI...</p>
      </div>
    </div>
  )

  return (
    <BrowserRouter>
      <Toaster
        position="top-center"
        toastOptions={{
          style: {
            background: '#16213E',
            color: '#fff',
            border: '1px solid rgba(255,107,53,0.3)',
            borderRadius: '12px',
          },
          success: {
            iconTheme: {
              primary: '#FF6B35',
              secondary: '#fff',
            },
          },
        }}
      />
      <Routes>
        <Route
          path="/"
          element={user ? <Navigate to="/home" replace /> : <Navigate to="/onboarding" replace />}
        />
        <Route path="/onboarding" element={<Onboarding />} />
        <Route path="/home" element={
          <ProtectedRoute><Home /></ProtectedRoute>
        } />
        <Route path="/content-result" element={
          <ProtectedRoute><ContentResult /></ProtectedRoute>
        } />
        <Route path="/poster-generator" element={
          <ProtectedRoute><PosterGenerator /></ProtectedRoute>
        } />
        <Route path="/history" element={
          <ProtectedRoute><History /></ProtectedRoute>
        } />
        <Route path="/profile" element={
          <ProtectedRoute><BusinessProfile /></ProtectedRoute>
        } />
        <Route path="/settings" element={
          <ProtectedRoute><Settings /></ProtectedRoute>
        } />
      </Routes>
    </BrowserRouter>
  )
}

export default App