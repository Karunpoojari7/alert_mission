import { useEffect, useState } from 'react'
import { useAlerts } from '../stores'
import { api } from '../api/client'
import { SevBadge, Panel, KPICard, CyberBtn, Spinner, SEV_COLOR } from '../components/ui'
import toast from 'react-hot-toast'
import { formatDistanceToNow } from 'date-fns'

export default function AlertsPage() {
  const { alerts, total, loading, load } = useAlerts()
  const [sevFilter, setSev] = useState('all')
  const [expanded, setExp]  = useState<number|null>(null)
  const [acking, setAcking] = useState<number|null>(null)
  const [showResolved, setShowRes] = useState(false)

  useEffect(() => {
    load({ resolved: showResolved ? true : false })
    const id = setInterval(() => load({ resolved: showResolved ? true : false }), 20_000)
    return () => clearInterval(id)
  }, [showResolved])

  const filtered = alerts.filter((a:any) => sevFilter==='all' || a.severity===sevFilter)
  const counts   = alerts.reduce((acc:any,a:any) => { acc[a.severity]=(acc[a.severity]||0)+1; return acc }, {})

  const ack = async (id:number) => {
    setAcking(id)
    try { await api.post(`/api/alerts/${id}/acknowledge`); toast.success('Alert acknowledged'); load({ resolved:false }) }
    catch { toast.error('Failed') }
    finally { setAcking(null) }
  }

  const resolve = async (id:number) => {
    try { await api.post(`/api/alerts/${id}/resolve`); toast.success('Alert resolved'); load({ resolved:false }) }
    catch { toast.error('Failed') }
  }

  return (
    <div style={{ padding:20, display:'flex', flexDirection:'column', gap:16 }}>
      <div style={{ display:'grid', gridTemplateColumns:'repeat(5,1fr)', gap:12 }}>
        <KPICard label="TOTAL ACTIVE"  value={total}               color="#E8F4FF"/>
        <KPICard label="CRITICAL"      value={counts.critical||0}  color="#FF3B3B" glow={!!(counts.critical)}/>
        <KPICard label="HIGH"          value={counts.high||0}      color="#FF8C00"/>
        <KPICard label="MEDIUM"        value={counts.medium||0}    color="#FFC107"/>
        <KPICard label="LOW"           value={counts.low||0}       color="#9E9E9E"/>
      </div>

      <Panel title="SECURITY EVENTS" accent="#FF3B3B" action={
        <div style={{ display:'flex', gap:6, flexWrap:'wrap', alignItems:'center' }}>
          {['all','critical','high','medium','low'].map(s=>(
            <button key={s} onClick={()=>setSev(s)} style={{
              padding:'3px 10px', cursor:'pointer', borderRadius:4,
              fontFamily:'var(--font-mono)', fontSize:8, letterSpacing:1.5, transition:'all 0.15s',
              background: sevFilter===s ? `${SEV_COLOR[s]||'rgba(0,229,255,0.12)'}20` : 'transparent',
              border: `1px solid ${sevFilter===s ? SEV_COLOR[s]||'#00E5FF' : 'rgba(0,229,255,0.15)'}`,
              color: sevFilter===s ? SEV_COLOR[s]||'#00E5FF' : 'var(--text-dim)',
            }}>{s.toUpperCase()}</button>
          ))}
          <div style={{ width:1, height:16, background:'var(--cyan-border)' }}/>
          <button onClick={()=>setShowRes(!showResolved)} style={{
            padding:'3px 10px', cursor:'pointer', borderRadius:4,
            fontFamily:'var(--font-mono)', fontSize:8, letterSpacing:1, transition:'all 0.15s',
            background: showResolved ? 'rgba(0,255,156,0.1)' : 'transparent',
            border:`1px solid ${showResolved ? 'rgba(0,255,156,0.4)' : 'rgba(0,229,255,0.15)'}`,
            color: showResolved ? 'var(--green)' : 'var(--text-dim)',
          }}>{showResolved ? '✓ RESOLVED' : 'ACTIVE ONLY'}</button>
        </div>
      }>
        {loading && alerts.length===0 ? <Spinner/> : (
          <div style={{ display:'flex', flexDirection:'column', gap:4 }}>
            {filtered.map((a:any) => {
              const isExp = expanded===a.id
              const sc    = SEV_COLOR[a.severity]||'#9E9E9E'
              return (
                <div key={a.id} style={{
                  borderRadius:6, overflow:'hidden', transition:'all 0.15s',
                  background: isExp ? 'rgba(0,229,255,0.025)' : 'rgba(255,255,255,0.012)',
                  border:`1px solid ${isExp ? 'rgba(0,229,255,0.2)' : 'rgba(255,255,255,0.04)'}`,
                  borderLeft:`3px solid ${sc}`,
                  boxShadow: isExp ? `0 0 20px ${sc}10` : 'none',
                }}>
                  <div style={{ display:'flex', alignItems:'center', gap:10, padding:'10px 14px', cursor:'pointer' }}
                    onClick={()=>setExp(isExp?null:a.id)}>
                    <SevBadge severity={a.severity} size="sm"/>
                    <div style={{
                      padding:'1px 7px', borderRadius:3,
                      background:'rgba(156,39,255,0.1)', border:'1px solid rgba(156,39,255,0.25)',
                      fontFamily:'var(--font-mono)', fontSize:8, color:'#9C27FF', letterSpacing:1, whiteSpace:'nowrap',
                    }}>{a.category?.replace(/_/g,' ').toUpperCase()}</div>
                    <div style={{ flex:1, minWidth:0 }}>
                      <div style={{ fontFamily:'var(--font-ui)', fontSize:12, fontWeight:600,
                        color:'var(--text-primary)', overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>
                        {a.title}
                      </div>
                      <div style={{ display:'flex', gap:8, marginTop:2 }}>
                        {a.source_ip && <span style={{ fontFamily:'var(--font-data)', fontSize:9, color:'#00E5FF',
                          background:'rgba(0,229,255,0.08)', padding:'1px 5px', borderRadius:3 }}>{a.source_ip}</span>}
                        <span style={{ fontFamily:'var(--font-mono)', fontSize:8, color:'var(--text-dim)' }}>
                          {a.created_at ? formatDistanceToNow(new Date(a.created_at),{addSuffix:true}) : ''}
                        </span>
                        {a.ml_confidence && <span style={{ fontFamily:'var(--font-mono)', fontSize:8, color:'#9C27FF' }}>
                          AI {(a.ml_confidence*100).toFixed(0)}%</span>}
                      </div>
                    </div>
                    {a.is_acknowledged && <span style={{ fontFamily:'var(--font-mono)', fontSize:8, color:'var(--green)',
                      padding:'1px 6px', border:'1px solid rgba(0,255,156,0.3)', borderRadius:3 }}>ACK</span>}
                    <span style={{ color:'var(--text-dim)', fontSize:11 }}>{isExp?'▲':'▼'}</span>
                  </div>

                  {isExp && (
                    <div style={{ padding:'0 14px 14px', borderTop:'1px solid rgba(255,255,255,0.04)' }}>
                      <div style={{ fontFamily:'var(--font-mono)', fontSize:11, color:'var(--text-secondary)',
                        lineHeight:1.7, marginTop:12, marginBottom:12 }}>{a.message}</div>
                      <div style={{ display:'flex', gap:8 }}>
                        {!a.is_acknowledged && (
                          <CyberBtn small color="#FFC107" disabled={acking===a.id} onClick={()=>ack(a.id)}>
                            {acking===a.id?'PROCESSING...':'ACKNOWLEDGE'}
                          </CyberBtn>
                        )}
                        {!a.is_resolved && <CyberBtn small color="#00FF9C" onClick={()=>resolve(a.id)}>RESOLVE</CyberBtn>}
                      </div>
                    </div>
                  )}
                </div>
              )
            })}
            {filtered.length===0 && (
              <div style={{ textAlign:'center', padding:60, fontFamily:'var(--font-mono)', fontSize:12, color:'var(--green)' }}>
                <div style={{ fontSize:44, marginBottom:14, filter:'drop-shadow(0 0 16px var(--green))' }}>✓</div>
                <div style={{ letterSpacing:4 }}>ALL CLEAR</div>
                <div style={{ fontSize:9, color:'var(--text-dim)', marginTop:6, letterSpacing:2 }}>NO ACTIVE THREATS DETECTED</div>
              </div>
            )}
          </div>
        )}
      </Panel>
    </div>
  )
}
