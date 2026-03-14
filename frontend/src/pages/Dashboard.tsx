import { useEffect, useRef } from 'react'
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, BarChart, Bar, PieChart, Pie, Cell } from 'recharts'
import { useDash, useAlerts, useLive } from '../stores'
import { KPICard, SevBadge, Panel, Spinner, SEV_COLOR } from '../components/ui'
import { wsConnect } from '../api/client'
import { formatDistanceToNow } from 'date-fns'

const CHART_COLORS = ['#ff3355','#ff6622','#ffaa00','#7a9ab8']

const CTooltip = ({ active, payload }: any) => {
  if (!active || !payload?.length) return null
  return (
    <div style={{ background:'var(--bg-elevated)', border:'1px solid var(--cyan-border)', borderRadius:6, padding:'8px 12px', fontFamily:'var(--font-mono)', fontSize:11 }}>
      {payload.map((p: any) => (
        <div key={p.name} style={{ color: p.color }}>{p.name}: {typeof p.value === 'number' ? p.value.toFixed(1) : p.value}</div>
      ))}
    </div>
  )
}

export default function Dashboard() {
  const { stats, traffic, alerts, loading, load } = useDash()
  const { addEvent, setConnected } = useLive()
  const wsRef = useRef<WebSocket | null>(null)

  useEffect(() => {
    load()
    const id = setInterval(load, 30_000)
    // WebSocket for live events
    wsRef.current = wsConnect('/ws/live', (evt) => {
      setConnected(true)
      addEvent(evt)
    })
    wsRef.current.onopen  = () => setConnected(true)
    wsRef.current.onclose = () => setConnected(false)
    return () => { clearInterval(id); wsRef.current?.close() }
  }, [])

  if (loading && !stats) return <div style={{ padding: 24 }}><Spinner /></div>

  const sevCounts = { critical: 0, high: 0, medium: 0, low: 0 }
  alerts.forEach((a: any) => { if (sevCounts[a.severity as keyof typeof sevCounts] !== undefined) sevCounts[a.severity as keyof typeof sevCounts]++ })
  const pieData = Object.entries(sevCounts).filter(([,v]) => v > 0).map(([k,v]) => ({ name: k, value: v }))

  return (
    <div style={{ padding: 24 }}>
      {/* KPI row */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 12, marginBottom: 20 }}>
        <KPICard label="TOTAL DEVICES"    value={stats?.total_devices ?? '—'}    color="var(--cyan)"    glow />
        <KPICard label="ONLINE"           value={stats?.online_devices ?? '—'}   color="var(--green)"  />
        <KPICard label="ACTIVE ALERTS"    value={stats?.active_alerts ?? '—'}    color="var(--red)"    glow={!!stats?.active_alerts} />
        <KPICard label="CRITICAL ALERTS"  value={stats?.critical_alerts ?? '—'}  color="#ff3355"       />
        <KPICard label="ML ANOMALIES 24H" value={stats?.anomalies_24h ?? '—'}    color="var(--amber)"  />
      </div>

      {/* Charts row */}
      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 12, marginBottom: 20 }}>
        <Panel title="NETWORK THROUGHPUT · LIVE" action={
          <span style={{ fontFamily: 'var(--font-mono)', fontSize: 9, color: 'var(--text-dim)' }}>LAST 60 MIN</span>
        }>
          <ResponsiveContainer width="100%" height={200}>
            <AreaChart data={traffic}>
              <defs>
                <linearGradient id="gin" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%"  stopColor="var(--cyan)"    stopOpacity={0.3}/>
                  <stop offset="95%" stopColor="var(--cyan)"    stopOpacity={0}/>
                </linearGradient>
                <linearGradient id="gout" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%"  stopColor="var(--magenta)" stopOpacity={0.3}/>
                  <stop offset="95%" stopColor="var(--magenta)" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <XAxis dataKey="timestamp" tick={{ fill: 'var(--text-dim)', fontSize: 9, fontFamily: 'var(--font-mono)' }} tickFormatter={v => v?.slice(11,16) || ''} />
              <YAxis tick={{ fill: 'var(--text-dim)', fontSize: 9, fontFamily: 'var(--font-mono)' }} />
              <Tooltip content={<CTooltip />} />
              <Area type="monotone" dataKey="inbound_mbps"  stroke="var(--cyan)"    fill="url(#gin)"  name="Inbound Mbps"  strokeWidth={2}/>
              <Area type="monotone" dataKey="outbound_mbps" stroke="var(--magenta)" fill="url(#gout)" name="Outbound Mbps" strokeWidth={2}/>
            </AreaChart>
          </ResponsiveContainer>
        </Panel>

        <Panel title="ALERT DISTRIBUTION">
          {pieData.length > 0 ? (
            <ResponsiveContainer width="100%" height={200}>
              <PieChart>
                <Pie data={pieData} cx="50%" cy="50%" innerRadius={55} outerRadius={80} paddingAngle={3} dataKey="value">
                  {pieData.map((entry,i) => (
                    <Cell key={i} fill={SEV_COLOR[entry.name]} stroke="none"/>
                  ))}
                </Pie>
                <Tooltip content={<CTooltip />} />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div style={{ height: 200, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontSize: 32, color: 'var(--green)', marginBottom: 8 }}>✓</div>
                <div style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--text-dim)' }}>NO ACTIVE ALERTS</div>
              </div>
            </div>
          )}
          {/* Legend */}
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 8 }}>
            {Object.entries(sevCounts).map(([k,v]) => (
              <div key={k} style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                <div style={{ width: 8, height: 8, borderRadius: 2, background: SEV_COLOR[k] }}/>
                <span style={{ fontFamily: 'var(--font-mono)', fontSize: 9, color: 'var(--text-dim)' }}>{k}: {v}</span>
              </div>
            ))}
          </div>
        </Panel>
      </div>

      {/* Bottom row: alerts + anomaly bar */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
        <Panel title="RECENT THREATS">
          <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            {alerts.slice(0, 8).map((a: any) => (
              <div key={a.id} style={{
                display: 'flex', alignItems: 'center', gap: 10, padding: '8px 10px',
                borderRadius: 6, background: 'rgba(255,255,255,0.02)',
                border: '1px solid rgba(255,255,255,0.04)',
              }}>
                <SevBadge severity={a.severity} size="sm" />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: 11, fontWeight: 600, color: 'var(--text-primary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {a.title}
                  </div>
                  <div style={{ fontFamily: 'var(--font-mono)', fontSize: 9, color: 'var(--text-dim)' }}>
                    {a.source_ip || 'N/A'} · {a.created_at ? formatDistanceToNow(new Date(a.created_at), { addSuffix: true }) : ''}
                  </div>
                </div>
              </div>
            ))}
            {alerts.length === 0 && (
              <div style={{ textAlign: 'center', padding: 20, fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--text-dim)' }}>
                ALL CLEAR — NO ACTIVE THREATS
              </div>
            )}
          </div>
        </Panel>

        <Panel title="ANOMALY SCORE · 24H">
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={traffic.slice(-24)}>
              <XAxis dataKey="timestamp" tick={{ fill: 'var(--text-dim)', fontSize: 8, fontFamily: 'var(--font-mono)' }} tickFormatter={v => v?.slice(11,16) || ''} />
              <YAxis tick={{ fill: 'var(--text-dim)', fontSize: 9, fontFamily: 'var(--font-mono)' }} domain={[0,1]} tickFormatter={v => `${Math.round(v*100)}%`} />
              <Tooltip content={<CTooltip />} />
              <Bar dataKey="anomaly_score" name="Anomaly Score" radius={[3,3,0,0]}>
                {(traffic.slice(-24) || []).map((entry: any, index: number) => (
                  <Cell key={index} fill={entry.anomaly_score > 0.7 ? 'var(--red)' : entry.anomaly_score > 0.4 ? 'var(--amber)' : 'var(--cyan)'}/>
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </Panel>
      </div>
    </div>
  )
}
