// ── Alerta Design System — Premium UI Components v1.0 ─────────────────────────
import React from 'react'

export const SEV_COLOR: Record<string,string> = {
  critical: '#FF2D55',
  high:     '#FF9500',
  medium:   '#FFD60A',
  low:      '#8BA8C4',
  safe:     '#99f2d1',
}

// ── KPI Card ──────────────────────────────────────────────────────────────────
interface KPIProps {
  label: string; value: string|number; sub?: string;
  color?: string; glow?: boolean;
}
export function KPICard({ label, value, sub, color='var(--alerta-mint)', glow=false, onClick }: KPIProps & { onClick?: () => void }) {
  const c = color.startsWith('var') ? '#99f2d1' : color
  return (
    <div 
      onClick={onClick}
      className="hover-lift interactive-card"
      style={{
        background:       'var(--bg-surface)',
        border:           '1px solid var(--border-lite)',
        borderRadius:     '20px',
        padding:          '24px',
        position:         'relative',
        overflow:         'hidden',
        boxShadow:        glow ? 'var(--shadow-glow)' : 'var(--shadow-md)',
        cursor:           onClick ? 'pointer' : 'default',
        transition:       'all 0.5s cubic-bezier(0.16, 1, 0.3, 1)'
      }}
    >
      {/* Dynamic Liquid Glow */}
      <div style={{
        position:'absolute', top:'-50%', right:'-50%', width:'200%', height:'200%',
        background: `radial-gradient(circle at center, ${hexToRgba(c, 0.1)} 0%, transparent 50%)`,
        pointerEvents:'none',
        animation: 'float 6s ease-in-out infinite'
      }}/>
      
      <div style={{
        fontFamily:'var(--font-ui)', fontSize:12, fontWeight:700, color:'var(--text-muted)',
        letterSpacing:2, marginBottom:12, textTransform:'uppercase',
      }}>{label}</div>
      <div className="shimmer-text" style={{
        fontFamily:'var(--font-display)', fontSize:32, fontWeight:900,
        lineHeight:1,
      }}>{value}</div>
      {sub && <div style={{
        fontFamily:'var(--font-ui)', fontSize:14,
        color:'var(--text-secondary)', marginTop:8, fontWeight: 500
      }}>{sub}</div>}
    </div>
  )
}

// ── Glass Panel ───────────────────────────────────────────────────────────────
export function Panel({ title, action, children, style, accent }: {
  title:string; action?:React.ReactNode; children:React.ReactNode;
  style?:React.CSSProperties; accent?:string;
}) {
  return (
    <div 
      className="animate-entrance hover-lift"
      style={{
        background:           'var(--bg-glass)',
        backdropFilter:       'var(--blur-md)',
        WebkitBackdropFilter: 'var(--blur-md)',
        border:               '1px solid var(--border-main)',
        borderRadius:         '24px',
        overflow:             'hidden',
        boxShadow:            'var(--shadow-md)',
        transition:           'all 0.5s cubic-bezier(0.16, 1, 0.3, 1)',
        ...style,
      }}
    >
      {/* Header */}
      <div style={{
        display:'flex', justifyContent:'space-between', alignItems:'center',
        padding:'20px 24px',
        borderBottom:'1px solid var(--border-lite)',
      }}>
        <div style={{ display:'flex', alignItems:'center', gap:12 }}>
          <div style={{
            width:4, height:20,
            background: 'var(--gradient-main)',
            borderRadius:2,
            boxShadow: '0 0 10px var(--alerta-mint)'
          }}/>
          <span style={{
            fontFamily:'var(--font-ui)', fontSize:18, fontWeight:700,
            color:'var(--text-primary)', letterSpacing:0.5,
          }}>{title}</span>
        </div>
        {action}
      </div>
      <div style={{ padding:'24px' }}>{children}</div>
    </div>
  )
}

// ── Cyber Button (Alerta Style) ────────────────────────────────────────────────
export function CyberBtn({ children, onClick, color, disabled=false, small=false, style }: any) {
  return (
    <button onClick={onClick} disabled={disabled}
      style={{
        padding:    small ? '8px 16px' : '14px 28px',
        background: color ? color : 'var(--gradient-main)',
        border:     'none',
        borderRadius: '14px',
        color:      '#000',
        fontWeight: 700,
        cursor:     disabled ? 'not-allowed' : 'pointer',
        fontFamily: 'var(--font-ui)',
        fontSize:   small ? 13 : 15,
        letterSpacing: 0.5,
        opacity:    disabled ? 0.4 : 1,
        transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
        boxShadow:  '0 4px 12px rgba(153, 242, 209, 0.3)',
        ...style
      }}
      onMouseEnter={e => { if (!disabled) {
        const b = e.currentTarget as HTMLButtonElement
        b.style.transform = 'translateY(-2px)'
        b.style.boxShadow = '0 8px 24px rgba(153, 242, 209, 0.5)'
      }}}
      onMouseLeave={e => {
        const b = e.currentTarget as HTMLButtonElement
        b.style.transform = 'translateY(0)'
        b.style.boxShadow = '0 4px 12px rgba(153, 242, 209, 0.3)'
      }}
    >{children}</button>
  )
}

// ── Spinner ───────────────────────────────────────────────────────────────────
export function Spinner({ label='PROCESSING...' }: { label?: string }) {
  return (
    <div style={{ display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', padding:40, gap:16 }}>
      <div className="alerta-spinner" style={{
        width:40, height:40, borderRadius:'50%',
        border:    '3px solid var(--bg-surface)',
        borderTop: '3px solid var(--alerta-mint)',
        animation: 'spin 1s linear infinite',
      }}/>
      <span style={{ fontFamily:'var(--font-ui)', fontSize:14, color:'var(--text-secondary)', fontWeight:600, letterSpacing:1 }}>{label}</span>
      <style>{`
        @keyframes spin { to { transform: rotate(360deg) } }
      `}</style>
    </div>
  )
}

// ── Hex → RGBA helper ─────────────────────────────────────────────────────────
function hexToRgba(hex: string, alpha: number): string {
  if (!hex || !hex.startsWith('#')) return `rgba(153, 242, 209, ${alpha})`
  const clean = hex.replace('#','')
  const r = parseInt(clean.slice(0,2),16)
  const g = parseInt(clean.slice(2,4),16)
  const b = parseInt(clean.slice(4,6),16)
  return `rgba(${r},${g},${b},${alpha})`
}
