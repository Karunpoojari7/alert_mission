import { useEffect } from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { useAuth } from './stores'
import Sidebar from './components/layout/Sidebar'
import Topbar  from './components/layout/Topbar'

import LoginPage    from './pages/LoginPage'
import Dashboard    from './pages/Dashboard'
import Traffic      from './pages/Traffic'
import Devices      from './pages/Devices'
import AlertsPage   from './pages/AlertsPage'
import Intel        from './pages/Intel'
import ThreatMap    from './pages/ThreatMap'
import AIAssistant  from './pages/AIAssistant'
import Reports      from './pages/Reports'
import Admin        from './pages/Admin'

function Guard({ children }: { children: React.ReactNode }) {
  const { user, loading, init } = useAuth()
  useEffect(() => { init() }, [])
  if (loading) return (
    <div style={{ height: '100vh', background: 'var(--bg-void)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div style={{ textAlign: 'center' }}>
        <div style={{ fontFamily: 'var(--font-display)', fontSize: 32, color: 'var(--cyan)', marginBottom: 12,
          textShadow: '0 0 30px var(--cyan)', letterSpacing: 8 }}>NW</div>
        <div style={{ fontFamily: 'var(--font-mono)', fontSize: 10, color: 'var(--text-dim)', letterSpacing: 4 }}>
          INITIALIZING...
        </div>
      </div>
    </div>
  )
  if (!user) return <Navigate to="/login" replace />
  return <>{children}</>
}

function Shell() {
  return (
    <div style={{ display: 'flex', height: '100vh', background: 'var(--bg-void)' }}>
      <Sidebar />
      <div style={{ marginLeft: 200, flex: 1, display: 'flex', flexDirection: 'column', minHeight: 0 }}>
        <Topbar />
        <main style={{ flex: 1, overflowY: 'auto', background: 'var(--bg-void)',
          backgroundImage: `
            radial-gradient(ellipse 80% 50% at 50% -20%, rgba(0,245,255,0.04), transparent),
            repeating-linear-gradient(0deg, transparent, transparent 49px, var(--grid-color) 49px, var(--grid-color) 50px),
            repeating-linear-gradient(90deg, transparent, transparent 49px, var(--grid-color) 49px, var(--grid-color) 50px)
          `,
        }}>
          <Routes>
            <Route path="/"        element={<Dashboard />} />
            <Route path="/traffic" element={<Traffic />} />
            <Route path="/devices" element={<Devices />} />
            <Route path="/alerts"  element={<AlertsPage />} />
            <Route path="/intel"   element={<Intel />} />
            <Route path="/map"     element={<ThreatMap />} />
            <Route path="/ai"      element={<AIAssistant />} />
            <Route path="/reports" element={<Reports />} />
            <Route path="/admin"   element={<Admin />} />
            <Route path="*"        element={<Navigate to="/" replace />} />
          </Routes>
        </main>
      </div>
    </div>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/*" element={<Guard><Shell /></Guard>} />
      </Routes>
    </BrowserRouter>
  )
}
