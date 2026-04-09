import { useLocation } from 'react-router-dom'
import { useState, useEffect } from 'react'

const TITLES: Record<string, { title: string; sub: string }> = {
  '/':        { title: 'CENTRAL HUB',     sub: 'Real-time Security Overview' },
  '/alerta':  { title: 'SCAN AI',         sub: 'Detect & Decipher Scams' },
  '/ai':      { title: 'AI ASSISTANT',    sub: 'Your Security Expert' },
  '/reports': { title: 'COMPLAINTS',      sub: 'Professional Filing Suite' },
  '/safety':  { title: 'COMMUNITY',       sub: 'Shared Awareness & Feed' },
  '/traffic': { title: 'ANALYTICS',       sub: 'Traffic & Threat Data' },
  '/admin':   { title: 'ACCOUNT',         sub: 'Preferences & Security' },
}

export default function Topbar() {
  const loc = useLocation()
  const info = TITLES[loc.pathname] || { title: 'ALERTA', sub: 'Security OS' }
  const [time, setTime] = useState(new Date())

  useEffect(() => {
    const t = setInterval(() => setTime(new Date()), 1000)
    return () => clearInterval(t)
  }, [])

  return (
    <header style={{
      height: 110, display: 'flex', flexDirection: 'column', 
      background: 'rgba(5, 5, 5, 0.85)', backdropFilter: 'blur(32px)',
      borderBottom: '1px solid var(--border-lite)', position: 'sticky', top: 0, zIndex: 90,
      width: '100%', overflow: 'hidden'
    }}>
      {/* Real-time Threat Ticker */}
      <div style={{ 
        width: '100%', height: 30, background: 'rgba(29, 233, 182, 0.05)', 
        borderBottom: '1px solid rgba(29, 233, 182, 0.1)', overflow: 'hidden',
        display: 'flex', alignItems: 'center', whiteSpace: 'nowrap'
      }}>
        <div style={{ 
          display: 'inline-block', paddingLeft: '100%', 
          animation: 'ticker-scroll 40s linear infinite', 
          fontSize: 11, fontWeight: 900, color: 'var(--alerta-mint)', letterSpacing: 2
        }}>
          [CRITICAL] CVE-2024-21626: RUNC CONTAINER ESCAPE DETECTED IN WILD &nbsp;&nbsp;&nbsp; • &nbsp;&nbsp;&nbsp;
          [ALERT] DARK WEB MENTION: 12 NEW BREACHES IDENTIFIED IN BF SECTOR &nbsp;&nbsp;&nbsp; • &nbsp;&nbsp;&nbsp;
          [INTEL] PHISHING PATTERN UPDATE: URRGENT KYC HOOKS RISING IN ASIA-PACIFIC &nbsp;&nbsp;&nbsp; • &nbsp;&nbsp;&nbsp;
          [SYSTEM] NEURAL ENGINE v4.2.0-PRO COMPILING NEW HEURISTIC SIGNATURES &nbsp;&nbsp;&nbsp; • &nbsp;&nbsp;&nbsp;
          [CRITICAL] ZERO-DAY EXPLOIT DETECTED IN MAINSTREAM OPENSSL CERT CHAINS
        </div>
      </div>

      <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 32px' }}>
        <div style={{ animation: 'float-up 0.3s ease' }}>
        <h2 className="glitch-text alerta-logo-active" style={{ fontFamily: 'var(--font-display)', fontSize: 26, fontWeight: 900, marginBottom: 4, letterSpacing: -0.5 }}>{info.title}</h2>
        <div style={{ fontSize: 13, color: 'var(--text-muted)', fontWeight: 800, letterSpacing: 2 }}>{info.sub.toUpperCase()}</div>
      </div>

      <div style={{ display: 'flex', gap: 32, alignItems: 'center' }}>
        {/* Global Search Simulation */}
        <div style={{ position: 'relative', width: 280 }}>
           <input 
             placeholder="Search threats, IDs, or tools..."
             style={{
                width: '100%', padding: '12px 20px', paddingLeft: 44, borderRadius: 14,
                background: 'rgba(255,255,255,0.03)', border: '1px solid var(--border-lite)',
                color: '#fff', fontSize: 13, fontWeight: 600, outline: 'none', transition: '0.2s',
                fontFamily: 'var(--font-mono)'
             }}
             onFocus={e => e.currentTarget.style.borderColor = 'var(--alerta-mint)'}
             onBlur={e => e.currentTarget.style.borderColor = 'var(--border-lite)'}
           />
           <span style={{ position: 'absolute', left: 18, top: '50%', transform: 'translateY(-50%)', opacity: 0.5 }}>🔍</span>
        </div>

        {/* HUD Stats */}
        <div style={{ display: 'flex', gap: 16 }}>
          <div style={{ 
            padding: '10px 20px', borderRadius: 12, background: 'var(--bg-base)', 
            border: '1px solid var(--border-lite)', display: 'flex', alignItems: 'center', gap: 10
          }}>
            <div className="status-dot-pulse" style={{ width: 8, height: 8, borderRadius: '50%', background: 'var(--alerta-mint)', boxShadow: '0 0 10px var(--alerta-mint)' }} />
            <span style={{ fontSize: 13, fontWeight: 800, color: 'var(--alerta-mint)', letterSpacing: 1 }}>SYSTEM SECURE</span>
          </div>
          <div style={{ 
            padding: '10px 20px', borderRadius: 12, background: 'var(--bg-base)', 
            border: '1px solid var(--border-lite)', fontSize: 13, fontWeight: 800, letterSpacing: 1, color: 'rgba(255,255,255,0.85)',
            fontFamily: 'var(--font-data)'
          }}>
             {time.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
          </div>
        </div>

        {/* Notifications */}
        <div style={{ 
          width: 48, height: 48, borderRadius: 16, background: 'var(--bg-surface)', 
          border: '1px solid var(--border-lite)', display: 'flex', alignItems: 'center', 
          justifyContent: 'center', fontSize: 20, cursor: 'pointer', position: 'relative', transition: '0.2s'
        }} onMouseEnter={e => e.currentTarget.style.borderColor = 'var(--border-main)'} onMouseLeave={e => e.currentTarget.style.borderColor = 'var(--border-lite)'}>
          🔔
          <div style={{ position: 'absolute', top: -4, right: -4, width: 18, height: 18, borderRadius: '50%', background: 'var(--critical)', color: '#fff', fontSize: 10, display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 900, border: '3px solid #000' }}>3</div>
        </div>
        </div>
      </div>
      <style>{`
        @keyframes float-up { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
        @keyframes pulse-teal { 0% { opacity: 0.4; } 50% { opacity: 1; } 100% { opacity: 0.4; } }
        @keyframes ticker-scroll {
          0% { transform: translateX(0); }
          100% { transform: translateX(-100%); }
        }
      `}</style>
    </header>
  )
}
