import { useNavigate, useLocation } from 'react-router-dom'
import { useAuth, useLive, useAlerts } from '../../stores'

const NAV = [
  { path:'/',        icon:'⬡',  label:'DASHBOARD',       desc:'Overview' },
  { path:'/traffic', icon:'◈',  label:'TRAFFIC',          desc:'Monitor' },
  { path:'/devices', icon:'◉',  label:'DEVICES',          desc:'Inventory' },
  { path:'/alerts',  icon:'⚡',  label:'ALERTS',           desc:'Threats', badge: true },
  { path:'/intel',   icon:'🛡',  label:'INTEL',            desc:'CVE · Dark Web' },
  { path:'/map',     icon:'🌐',  label:'THREAT MAP',       desc:'GeoIP' },
  { path:'/ai',      icon:'◎',  label:'AI ASSISTANT',     desc:'Claude AI' },
  { path:'/reports', icon:'📋', label:'REPORTS',          desc:'Compliance' },
  { path:'/admin',   icon:'⚙',  label:'ADMIN',            desc:'Config', adminOnly: true },
]

export default function Sidebar() {
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const { user, logout } = useAuth()
  const { connected } = useLive()
  const { alerts } = useAlerts()
  const criticals = alerts.filter(a => a.severity === 'critical' || a.severity === 'high').length

  const items = NAV.filter(n => !n.adminOnly || user?.role === 'super_admin')

  return (
    <aside style={{
      width: 200, background: 'var(--bg-deep)', height: '100vh', position: 'fixed',
      left: 0, top: 0, display: 'flex', flexDirection: 'column',
      borderRight: '1px solid var(--cyan-border)',
      backgroundImage: `repeating-linear-gradient(0deg, transparent, transparent 39px, var(--grid-color) 39px, var(--grid-color) 40px)`,
    }}>
      {/* Logo */}
      <div style={{ padding: '20px 16px 16px', borderBottom: '1px solid var(--cyan-border)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{
            width: 36, height: 36, borderRadius: 8, flexShrink: 0,
            background: 'linear-gradient(135deg, var(--cyan) 0%, var(--purple) 100%)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 16, boxShadow: '0 0 20px rgba(0,245,255,0.4)',
            fontFamily: 'var(--font-display)',
          }}>N</div>
          <div>
            <div style={{ fontFamily: 'var(--font-display)', fontSize: 13, fontWeight: 700, color: 'var(--cyan)', letterSpacing: 2 }}>
              NETWATCH
            </div>
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: 8, color: 'var(--text-dim)', letterSpacing: 2 }}>
              AI · v3.0.0
            </div>
          </div>
        </div>
        {/* Status bar */}
        <div style={{ marginTop: 10, display: 'flex', alignItems: 'center', gap: 6 }}>
          <div style={{
            width: 6, height: 6, borderRadius: '50%',
            background: connected ? 'var(--green)' : 'var(--red)',
            boxShadow: `0 0 8px ${connected ? 'var(--green)' : 'var(--red)'}`,
            animation: connected ? 'pulse 2s infinite' : 'none',
          }}/>
          <span style={{ fontFamily: 'var(--font-mono)', fontSize: 9, color: connected ? 'var(--green)' : 'var(--red)', letterSpacing: 2 }}>
            {connected ? 'LIVE FEED' : 'DISCONNECTED'}
          </span>
        </div>
      </div>

      {/* Nav */}
      <nav style={{ flex: 1, overflowY: 'auto', padding: '8px 8px' }}>
        {items.map(n => {
          const active = pathname === n.path
          return (
            <button key={n.path} onClick={() => navigate(n.path)} style={{
              width: '100%', display: 'flex', alignItems: 'center', gap: 10,
              padding: '9px 10px', borderRadius: 6, border: 'none', cursor: 'pointer',
              marginBottom: 2, fontFamily: 'var(--font-ui)', transition: 'all 0.15s',
              background: active ? 'rgba(0,245,255,0.08)' : 'transparent',
              borderLeft: active ? '2px solid var(--cyan)' : '2px solid transparent',
              color: active ? 'var(--cyan)' : 'var(--text-secondary)',
              position: 'relative',
            }}>
              <span style={{ fontSize: 14, flexShrink: 0 }}>{n.icon}</span>
              <div style={{ flex: 1, textAlign: 'left', minWidth: 0 }}>
                <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: 1, whiteSpace: 'nowrap' }}>{n.label}</div>
                <div style={{ fontSize: 9, opacity: 0.6, letterSpacing: 0.5 }}>{n.desc}</div>
              </div>
              {n.badge && criticals > 0 && (
                <span style={{
                  background: 'var(--red)', borderRadius: 4, padding: '1px 5px',
                  fontFamily: 'var(--font-mono)', fontSize: 9, color: '#fff', fontWeight: 700,
                  boxShadow: '0 0 8px var(--red)',
                }}>{criticals}</span>
              )}
              {active && <div style={{
                position: 'absolute', right: 0, top: '50%', transform: 'translateY(-50%)',
                width: 2, height: '60%', background: 'var(--cyan)',
                boxShadow: '0 0 8px var(--cyan)', borderRadius: 1,
              }}/>}
            </button>
          )
        })}
      </nav>

      {/* User */}
      <div style={{ padding: '12px', borderTop: '1px solid var(--cyan-border)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10 }}>
          <div style={{
            width: 28, height: 28, borderRadius: '50%', flexShrink: 0,
            background: 'linear-gradient(135deg, var(--purple), var(--cyan))',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontFamily: 'var(--font-display)', fontSize: 10, fontWeight: 700, color: '#fff',
          }}>{user?.name?.charAt(0) || 'U'}</div>
          <div style={{ minWidth: 0, flex: 1 }}>
            <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-primary)', truncate: 'true', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              {user?.name?.split(' ')[0] || 'User'}
            </div>
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: 8, color: 'var(--purple)', letterSpacing: 1 }}>
              {user?.role?.replace('_',' ').toUpperCase() || ''}
            </div>
          </div>
        </div>
        <button onClick={logout} style={{
          width: '100%', padding: '6px', background: 'rgba(255,51,85,0.08)',
          border: '1px solid rgba(255,51,85,0.25)', borderRadius: 5, color: 'var(--red)',
          fontFamily: 'var(--font-mono)', fontSize: 9, cursor: 'pointer', letterSpacing: 2,
          transition: 'all 0.15s',
        }}>SIGN OUT</button>
      </div>

      <style>{`
        @keyframes pulse { 0%,100%{opacity:1} 50%{opacity:0.4} }
      `}</style>
    </aside>
  )
}
