import { useEffect, useState } from 'react'
import { useAlerts } from '../stores'
import { api } from '../api/client'
import { SevBadge, Panel, KPICard, CyberBtn, Spinner } from '../components/ui'
import toast from 'react-hot-toast'
import { formatDistanceToNow } from 'date-fns'

const CAT_COLOR: Record<string,string> = {
  intrusion:'var(--red)', anomaly:'var(--magenta)', performance:'var(--amber)',
  bandwidth:'var(--cyan)', security:'var(--red)', vulnerability:'#ff6622',
  dark_web:'var(--purple)', traffic_anomaly:'var(--magenta)', syslog:'var(--text-secondary)',
  brute_force:'var(--red)', port_scan:'var(--amber)', malware:'var(--red)',
}

export default function AlertsPage() {
  const { alerts, total, loading, load } = useAlerts()
  const [sevFilter, setSevFilter] = useState('all')
  const [catFilter, setCatFilter] = useState('all')
  const [expanded, setExpanded] = useState<number | null>(null)
  const [acking, setAcking] = useState<number | null>(null)

  useEffect(() => {
    load({ resolved: false })
    const id = setInterval(() => load({ resolved: false }), 20_000)
    return () => clearInterval(id)
  }, [])

  const filtered = alerts.filter((a: any) => {
    const sev = sevFilter === 'all' || a.severity === sevFilter
    const cat = catFilter === 'all' || a.category === catFilter
    return sev && cat
  })

  const sevCounts = alerts.reduce((acc: any, a: any) => { acc[a.severity] = (acc[a.severity] || 0) + 1; return acc }, {})
  const categories = [...new Set(alerts.map((a: any) => a.category))] as string[]

  const ackAlert = async (id: number) => {
    setAcking(id)
    try { await api.post(`/api/alerts/${id}/acknowledge`); toast.success('Alert acknowledged'); load({ resolved: false }) }
    catch { toast.error('Failed to acknowledge') }
    finally { setAcking(null) }
  }

  const resolveAlert = async (id: number) => {
    try { await api.post(`/api/alerts/${id}/resolve`); toast.success('Alert resolved'); load({ resolved: false }) }
    catch { toast.error('Failed to resolve') }
  }

  return (
    <div style={{ padding: 24 }}>
      <div style={{ display:'grid', gridTemplateColumns:'repeat(5,1fr)', gap:12, marginBottom:20 }}>
        <KPICard label="TOTAL ACTIVE" value={total}                   color="var(--text-primary)" />
        <KPICard label="CRITICAL"     value={sevCounts.critical || 0} color="var(--red)"    glow={!!(sevCounts.critical)} />
        <KPICard label="HIGH"         value={sevCounts.high     || 0} color="#ff6622" />
        <KPICard label="MEDIUM"       value={sevCounts.medium   || 0} color="var(--amber)" />
        <KPICard label="LOW"          value={sevCounts.low      || 0} color="var(--text-dim)" />
      </div>

      <Panel title="SECURITY EVENTS" action={
        <div style={{ display:'flex', gap:6, flexWrap:'wrap' }}>
          {/* Severity filter */}
          {['all','critical','high','medium','low'].map(s => (
            <button key={s} onClick={() => setSevFilter(s)} style={{
              padding:'3px 9px', cursor:'pointer', fontFamily:'var(--font-mono)', fontSize:9, borderRadius:4,
              background: sevFilter === s ? 'rgba(0,245,255,0.1)' : 'transparent',
              border: `1px solid ${sevFilter === s ? 'var(--cyan)' : 'var(--cyan-border)'}`,
              color: sevFilter === s ? 'var(--cyan)' : 'var(--text-dim)',
            }}>{s.toUpperCase()}</button>
          ))}
          <div style={{ width:1, background:'var(--cyan-border)' }}/>
          <button onClick={() => load({ resolved: true })} style={{ padding:'3px 9px', cursor:'pointer', fontFamily:'var(--font-mono)', fontSize:9, borderRadius:4, background:'transparent', border:'1px solid var(--cyan-border)', color:'var(--text-dim)' }}>SHOW RESOLVED</button>
          <button onClick={() => load({ resolved: false })} style={{ padding:'3px 9px', cursor:'pointer', fontFamily:'var(--font-mono)', fontSize:9, borderRadius:4, background:'transparent', border:'1px solid var(--cyan-border)', color:'var(--text-dim)' }}>ACTIVE ONLY</button>
        </div>
      }>
        {loading && alerts.length === 0 ? <Spinner /> : (
          <div style={{ display:'flex', flexDirection:'column', gap:4 }}>
            {filtered.map((a: any) => {
              const isExp = expanded === a.id
              const catColor = CAT_COLOR[a.category] || 'var(--text-dim)'
              return (
                <div key={a.id} style={{
                  background: isExp ? 'rgba(0,245,255,0.03)' : 'rgba(255,255,255,0.01)',
                  border: `1px solid ${isExp ? 'var(--cyan-border)' : 'rgba(255,255,255,0.05)'}`,
                  borderRadius: 6, overflow: 'hidden', transition: 'all 0.15s',
                  borderLeft: `3px solid ${a.severity === 'critical' ? 'var(--red)' : a.severity === 'high' ? '#ff6622' : a.severity === 'medium' ? 'var(--amber)' : 'var(--text-dim)'}`,
                }}>
                  <div style={{ display:'flex', alignItems:'center', gap:10, padding:'10px 14px', cursor:'pointer' }}
                    onClick={() => setExpanded(isExp ? null : a.id)}>
                    <SevBadge severity={a.severity} size="sm" />
                    <span style={{ padding:'1px 6px', borderRadius:4, background:`${catColor}15`, border:`1px solid ${catColor}33`, color:catColor, fontFamily:'var(--font-mono)', fontSize:8, letterSpacing:1 }}>
                      {a.category?.replace('_',' ').toUpperCase()}
                    </span>
                    <div style={{ flex:1, minWidth:0 }}>
                      <div style={{ fontSize:12, fontWeight:600, color:'var(--text-primary)', overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{a.title}</div>
                      <div style={{ fontFamily:'var(--font-mono)', fontSize:9, color:'var(--text-dim)', marginTop:2 }}>
                        {a.source_ip && <span style={{ color:'var(--cyan)' }}>{a.source_ip} → </span>}
                        {a.destination_ip && <span>{a.destination_ip} · </span>}
                        {a.created_at ? formatDistanceToNow(new Date(a.created_at), { addSuffix:true }) : ''}
                        {a.ml_confidence && <span style={{ color:'var(--purple)', marginLeft:8 }}>AI {(a.ml_confidence*100).toFixed(0)}%</span>}
                      </div>
                    </div>
                    {a.is_acknowledged && <span style={{ fontFamily:'var(--font-mono)', fontSize:8, color:'var(--green)', letterSpacing:1, padding:'1px 5px', border:'1px solid rgba(0,255,136,0.3)', borderRadius:3 }}>ACK</span>}
                    <span style={{ color:'var(--text-dim)', fontSize:12 }}>{isExp ? '▲' : '▼'}</span>
                  </div>
                  {isExp && (
                    <div style={{ padding:'0 14px 14px', borderTop:'1px solid rgba(255,255,255,0.04)' }}>
                      <div style={{ fontFamily:'var(--font-mono)', fontSize:11, color:'var(--text-secondary)', lineHeight:1.6, marginTop:10, marginBottom:12 }}>{a.message}</div>
                      {a.raw_data && (
                        <pre style={{ fontFamily:'var(--font-mono)', fontSize:9, color:'var(--text-dim)', background:'var(--bg-void)', padding:10, borderRadius:5, overflow:'auto', maxHeight:120, marginBottom:12 }}>
                          {JSON.stringify(a.raw_data, null, 2)}
                        </pre>
                      )}
                      <div style={{ display:'flex', gap:8 }}>
                        {!a.is_acknowledged && (
                          <CyberBtn small color="var(--amber)" disabled={acking === a.id} onClick={() => ackAlert(a.id)}>
                            {acking === a.id ? 'ACKING...' : 'ACKNOWLEDGE'}
                          </CyberBtn>
                        )}
                        {!a.is_resolved && (
                          <CyberBtn small color="var(--green)" onClick={() => resolveAlert(a.id)}>RESOLVE</CyberBtn>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              )
            })}
            {filtered.length === 0 && (
              <div style={{ textAlign:'center', padding:48, fontFamily:'var(--font-mono)', fontSize:12, color:'var(--green)' }}>
                <div style={{ fontSize:40, marginBottom:12 }}>✓</div>
                ALL CLEAR — NO ACTIVE THREATS
              </div>
            )}
          </div>
        )}
      </Panel>
    </div>
  )
}
