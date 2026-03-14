import { useLocation } from 'react-router-dom'
import { useAuth } from '../../stores'
import { useState, useEffect } from 'react'

const PAGE_META: Record<string, { title: string; sub: string }> = {
  '/':        { title: 'COMMAND CENTER',    sub: 'Real-time network overview' },
  '/traffic': { title: 'TRAFFIC MONITOR',   sub: 'Live throughput & anomalies' },
  '/devices': { title: 'DEVICE INVENTORY',  sub: 'SNMP managed assets' },
  '/alerts':  { title: 'THREAT ALERTS',     sub: 'Security events & incidents' },
  '/intel':   { title: 'SECURITY INTEL',    sub: 'CVE · Baselines · Dark web' },
  '/map':     { title: 'GLOBAL THREAT MAP', sub: 'GeoIP attack origins' },
  '/ai':      { title: 'AI ASSISTANT',      sub: 'Claude AI security analyst' },
  '/reports': { title: 'COMPLIANCE REPORTS',sub: 'PCI-DSS · ISO 27001' },
  '/admin':   { title: 'ADMIN PANEL',       sub: 'System configuration' },
}

export default function Topbar() {
  const { pathname } = useLocation()
  const { user } = useAuth()
  const meta = PAGE_META[pathname] || { title: 'NETWATCH.AI', sub: '' }
  const [time, setTime] = useState(new Date())
  useEffect(() => { const id = setInterval(() => setTime(new Date()), 1000); return () => clearInterval(id) }, [])

  return (
    <header style={{
      height: 56, background: 'var(--bg-surface)',
      borderBottom: '1px solid var(--cyan-border)',
      display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      padding: '0 24px', flexShrink: 0,
      backgroundImage: 'linear-gradient(90deg, rgba(0,245,255,0.03) 0%, transparent 50%)',
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        <div style={{ width: 3, height: 32, background: 'linear-gradient(var(--cyan), var(--purple))', borderRadius: 2 }}/>
        <div>
          <div style={{ fontFamily: 'var(--font-display)', fontSize: 14, fontWeight: 700, color: 'var(--text-primary)', letterSpacing: 3 }}>
            {meta.title}
          </div>
          <div style={{ fontFamily: 'var(--font-mono)', fontSize: 9, color: 'var(--text-dim)', letterSpacing: 2 }}>
            {meta.sub}
          </div>
        </div>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
        <div style={{ textAlign: 'right' }}>
          <div style={{ fontFamily: 'var(--font-mono)', fontSize: 14, color: 'var(--cyan)', letterSpacing: 2 }}>
            {time.toLocaleTimeString([], { hour12: false })}
          </div>
          <div style={{ fontFamily: 'var(--font-mono)', fontSize: 9, color: 'var(--text-dim)', letterSpacing: 1 }}>
            {time.toLocaleDateString([], { year: 'numeric', month: 'short', day: '2-digit' }).toUpperCase()}
          </div>
        </div>
        <div style={{ width: 1, height: 32, background: 'var(--cyan-border)' }}/>
        <div style={{ textAlign: 'right' }}>
          <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-primary)' }}>{user?.name || 'Analyst'}</div>
          <div style={{ fontFamily: 'var(--font-mono)', fontSize: 9, color: 'var(--purple)', letterSpacing: 1 }}>
            {user?.role?.replace('_',' ').toUpperCase() || ''}
          </div>
        </div>
      </div>
    </header>
  )
}
