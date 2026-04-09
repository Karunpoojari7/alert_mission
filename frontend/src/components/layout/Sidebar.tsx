import { useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../../stores'

const NAV = [
  { id: 'dashboard', label: 'Dashboard',   path: '/' },
  { id: 'scan',      label: 'Scan Detection', path: '/alerta' },
  { id: 'ai',        label: 'AI Assistant',   path: '/ai' },
  { id: 'reports',   label: 'Reports',        path: '/reports' },
  { id: 'community', label: 'Community',      path: '/safety' },
  { id: 'analytics', label: 'Analytics',      path: '/traffic' },
  { id: 'account',   label: 'Account',        path: '/admin' },
]

export default function Sidebar() {
  const { user, logout } = useAuth()
  const loc = useLocation()
  const navigate = useNavigate()

  return (
    <aside style={{
      width: 260, height: '100vh', position: 'fixed', left: 0, top: 0,
      background: 'var(--bg-base)', borderRight: '1px solid rgba(29, 233, 182, 0.08)',
      display: 'flex', flexDirection: 'column', zIndex: 100
    }}>
      {/* Brand - Scaled High-Visibility Logo */}
      <div style={{ padding: '32px 24px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16, borderBottom: '1px solid var(--border-lite)' }}>
        <img 
          src="/logo_alerta_transparent.png" 
          alt="ALERTA" 
          style={{ 
            height: 100, 
            objectFit: 'contain', 
            filter: 'drop-shadow(0 0 12px rgba(29, 233, 182, 0.3)) invert(0.9) brightness(1.2)' 
          }} 
        />
        <div style={{ 
          fontSize: 11, fontWeight: 900, color: 'var(--alerta-mint)', letterSpacing: 5, 
          textTransform: 'uppercase', opacity: 0.9 
        }}>Cyber Security OS</div>
      </div>

      {/* Nav */}
      <nav style={{ flex: 1, padding: '12px 0', display: 'flex', flexDirection: 'column', gap: 4 }}>
        {NAV.map(n => {
          const active = loc.pathname === n.path
          return (
            <div 
              key={n.id} 
              onClick={() => navigate(n.path)} 
              className="sidebar-nav-item"
              style={{
                display: 'flex', alignItems: 'center', gap: 16, padding: '14px 24px',
                cursor: 'pointer', transition: '0.3s', position: 'relative',
                background: active ? 'rgba(29, 233, 182, 0.05)' : 'transparent',
                color: active ? 'var(--alerta-mint)' : 'rgba(255,255,255,0.85)',
                borderLeft: active ? '4px solid var(--alerta-mint)' : '4px solid transparent'
              }}
            >
              <span style={{ fontSize: 13, fontWeight: 800, letterSpacing: 1.5 }}>{n.label.toUpperCase()}</span>
              {active && <div style={{ position: 'absolute', right: 0, top: 0, bottom: 0, width: 40, background: 'linear-gradient(to right, transparent, rgba(29, 233, 182, 0.03))' }} />}
            </div>
          )
        })}
      </nav>

      {/* User / Logout */}
      <div style={{ padding: '24px', borderTop: '1px solid var(--border-lite)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 20 }}>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontSize: 14, fontWeight: 800, color: '#fff', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{user?.name}</div>
            <div style={{ fontSize: 11, color: 'var(--alerta-mint)', fontWeight: 700, letterSpacing: 1 }}>{user?.role?.toUpperCase()}</div>
          </div>
        </div>
        <button onClick={logout} style={{
          width: '100%', padding: '12px', borderRadius: '10px', background: 'transparent',
          border: '1px solid var(--border-lite)', color: '#fff', fontSize: 12,
          fontWeight: 800, cursor: 'pointer', transition: 'all 0.2s', letterSpacing: 1
        }} onMouseEnter={e => { e.currentTarget.style.color = 'var(--alerta-mint)'; e.currentTarget.style.borderColor = 'var(--alerta-mint)' }} onMouseLeave={e => { e.currentTarget.style.color = '#fff'; e.currentTarget.style.borderColor = 'var(--border-lite)' }}>
          SIGN OUT
        </button>
      </div>
    </aside>
  )
}
