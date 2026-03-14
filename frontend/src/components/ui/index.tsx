// Shared cyberpunk UI primitives

export const SEV_COLOR: Record<string,string> = {
  critical: '#ff3355', high: '#ff6622', medium: '#ffaa00', low: '#7a9ab8', info: '#00aaff'
}
export const SEV_GLOW: Record<string,string> = {
  critical: 'rgba(255,51,85,0.25)', high: 'rgba(255,102,34,0.2)', medium: 'rgba(255,170,0,0.2)',
  low: 'rgba(122,154,184,0.15)', info: 'rgba(0,170,255,0.15)'
}

interface KPICardProps { label: string; value: string | number; sub?: string; color?: string; glow?: boolean }
export function KPICard({ label, value, sub, color = 'var(--cyan)', glow = false }: KPICardProps) {
  return (
    <div style={{
      background: 'var(--bg-surface)', border: `1px solid ${color}33`,
      borderRadius: 8, padding: '18px 20px', position: 'relative', overflow: 'hidden',
      boxShadow: glow ? `0 0 20px ${color}20` : 'none',
    }}>
      <div style={{
        position: 'absolute', top: 0, left: 0, right: 0, height: 2,
        background: `linear-gradient(90deg, transparent, ${color}, transparent)`,
      }}/>
      <div style={{ fontFamily: 'var(--font-mono)', fontSize: 9, color: 'var(--text-dim)', letterSpacing: 3, marginBottom: 8 }}>
        {label}
      </div>
      <div style={{ fontFamily: 'var(--font-display)', fontSize: 28, fontWeight: 900, color, lineHeight: 1, textShadow: glow ? `0 0 20px ${color}` : 'none' }}>
        {value}
      </div>
      {sub && <div style={{ fontFamily: 'var(--font-mono)', fontSize: 9, color: 'var(--text-dim)', marginTop: 6 }}>{sub}</div>}
    </div>
  )
}

interface SevBadgeProps { severity: string; size?: 'sm' | 'md' }
export function SevBadge({ severity, size = 'md' }: SevBadgeProps) {
  const c = SEV_COLOR[severity] || '#7a9ab8'
  return (
    <span style={{
      padding: size === 'sm' ? '1px 6px' : '2px 8px',
      borderRadius: 4, background: `${c}18`, border: `1px solid ${c}44`,
      color: c, fontFamily: 'var(--font-mono)', fontSize: size === 'sm' ? 8 : 10,
      fontWeight: 700, letterSpacing: 1, whiteSpace: 'nowrap',
    }}>{severity.toUpperCase()}</span>
  )
}

interface PanelProps { title: string; action?: React.ReactNode; children: React.ReactNode; style?: React.CSSProperties }
export function Panel({ title, action, children, style }: PanelProps) {
  return (
    <div style={{ background: 'var(--bg-surface)', border: '1px solid var(--cyan-border)', borderRadius: 8, overflow: 'hidden', ...style }}>
      <div style={{
        display: 'flex', justifyContent: 'space-between', alignItems: 'center',
        padding: '12px 16px', borderBottom: '1px solid var(--cyan-border)',
        background: 'linear-gradient(90deg, rgba(0,245,255,0.03), transparent)',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <div style={{ width: 2, height: 14, background: 'linear-gradient(var(--cyan), var(--purple))', borderRadius: 1 }}/>
          <span style={{ fontFamily: 'var(--font-display)', fontSize: 10, fontWeight: 700, color: 'var(--text-primary)', letterSpacing: 2 }}>{title}</span>
        </div>
        {action}
      </div>
      <div style={{ padding: 16 }}>{children}</div>
    </div>
  )
}

export function CyberBtn({ children, onClick, color = 'var(--cyan)', disabled = false, small = false }: any) {
  return (
    <button onClick={onClick} disabled={disabled} style={{
      padding: small ? '5px 12px' : '8px 18px',
      background: `${color}12`, border: `1px solid ${color}44`,
      borderRadius: 6, color, fontFamily: 'var(--font-mono)',
      fontSize: small ? 9 : 11, cursor: disabled ? 'not-allowed' : 'pointer',
      letterSpacing: 1, opacity: disabled ? 0.5 : 1, transition: 'all 0.15s',
    }}>{children}</button>
  )
}

export function Spinner() {
  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 40 }}>
      <div style={{
        width: 32, height: 32, borderRadius: '50%',
        border: '2px solid var(--cyan-border)',
        borderTop: '2px solid var(--cyan)',
        animation: 'spin 0.8s linear infinite',
      }}/>
      <style>{`@keyframes spin { to { transform: rotate(360deg) } }`}</style>
    </div>
  )
}
