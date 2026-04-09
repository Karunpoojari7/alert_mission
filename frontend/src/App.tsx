import { useEffect } from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { useAuth } from './stores'
import Sidebar         from './components/layout/Sidebar'
import Topbar          from './components/layout/Topbar'
import BackgroundCanvas from './components/layout/BackgroundCanvas'

import Landing     from './pages/Landing'
import LoginPage   from './pages/LoginPage'
import Dashboard   from './pages/Dashboard'
import Alerta      from './pages/Alerta'
import AIAssistant from './pages/AIAssistant'
import Reports     from './pages/Reports'
import Safety      from './pages/Safety'
import Traffic     from './pages/Traffic'
import Admin       from './pages/Admin'

function Guard({ children }: { children: React.ReactNode }) {
  const { user, loading, init } = useAuth()
  useEffect(() => { init() }, [])

  if (loading) return (
    <div style={{
      height: '100vh', background: '#000',
      display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 24,
    }}>
      <div style={{
        width: 60, height: 60, borderRadius: '50%',
        border: '3px solid rgba(153, 242, 209, 0.1)',
        borderTop: '3px solid var(--alerta-mint)',
        animation: 'spin 1s linear infinite'
      }} />
      <div style={{ fontFamily: 'var(--font-display)', fontSize: 24, fontWeight: 900, color: 'var(--alerta-mint)', letterSpacing: 8 }}>ALERTA OS</div>
      <style>{`@keyframes spin { to { transform: rotate(360deg) } }`}</style>
    </div>
  )

  if (!user) return <Navigate to="/login" replace />
  return <>{children}</>
}

function Shell() {
  return (
    <div style={{ display: 'flex', height: '100vh', width: '100vw', background: 'var(--bg-root)', overflow: 'hidden' }}>
      <Sidebar />
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', position: 'relative', marginLeft: 260, overflow: 'hidden' }}>
        <Topbar />
        <main style={{ flex: 1, overflowY: 'auto', background: 'transparent' }}>
          <Routes>
            <Route path="/"        element={<Dashboard />} />
            <Route path="/alerta"  element={<Alerta />} />
            <Route path="/ai"      element={<AIAssistant />} />
            <Route path="/reports" element={<Reports />} />
            <Route path="/safety"  element={<Safety />} />
            <Route path="/traffic" element={<Traffic />} />
            <Route path="/admin"   element={<Admin />} />
            <Route path="*"        element={<Navigate to="/" replace />} />
          </Routes>
        </main>
      </div>
    </div>
  )
}

import { GoogleOAuthProvider } from '@react-oauth/google'

// [SECURITY NOTE] Replace this with your actual Google Client ID from the Google Cloud Console
const GOOGLE_CLIENT_ID = "458142315729-placeholder.apps.googleusercontent.com"

export default function App() {
  return (
    <GoogleOAuthProvider clientId={GOOGLE_CLIENT_ID}>
      <BrowserRouter>
        <Routes>
          <Route path="/welcome" element={<Landing />} />
          <Route path="/login"   element={<LoginPage />} />
          <Route path="/*"       element={<Guard><BackgroundCanvas /><Shell /></Guard>} />
        </Routes>
      </BrowserRouter>
    </GoogleOAuthProvider>
  )
}
