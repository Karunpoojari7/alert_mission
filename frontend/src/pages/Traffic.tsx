import { useEffect, useState } from 'react'
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, LineChart, Line, BarChart, Bar, Cell } from 'recharts'
import { api } from '../api/client'
import { Panel, KPICard, Spinner } from '../components/ui'

const CTooltip = ({ active, payload }: any) => {
  if (!active || !payload?.length) return null
  return (
    <div style={{ background:'var(--bg-elevated)', border:'1px solid var(--cyan-border)', borderRadius:6, padding:'8px 12px', fontFamily:'var(--font-mono)', fontSize:11 }}>
      {payload.map((p: any, i: number) => <div key={i} style={{ color: p.color }}>{p.name}: {typeof p.value === 'number' ? p.value.toFixed(2) : p.value}</div>)}
    </div>
  )
}

export default function Traffic() {
  const [data, setData]     = useState<any[]>([])
  const [stats, setStats]   = useState<any>(null)
  const [window, setWindow] = useState(60)
  const [loading, setLoading] = useState(false)

  const load = async () => {
    setLoading(true)
    try {
      const [h, s] = await Promise.all([
        api.get(`/api/traffic/history?minutes=${window}`),
        api.get('/api/traffic/stats'),
      ])
      setData(h.data.samples || [])
      setStats(s.data)
    } finally { setLoading(false) }
  }

  useEffect(() => { load(); const id = setInterval(load, 15_000); return () => clearInterval(id) }, [window])

  const totalIn  = data.reduce((s: number, d: any) => s + (d.inbound_mbps || 0), 0) / (data.length || 1)
  const totalOut = data.reduce((s: number, d: any) => s + (d.outbound_mbps || 0), 0) / (data.length || 1)
  const maxIn    = Math.max(...data.map((d: any) => d.inbound_mbps || 0), 0)
  const anomalies = data.filter((d: any) => d.is_anomalous).length

  return (
    <div style={{ padding: 24 }}>
      {/* Controls */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 20 }}>
        <span style={{ fontFamily: 'var(--font-mono)', fontSize: 9, color: 'var(--text-dim)', letterSpacing: 2 }}>WINDOW:</span>
        {[15, 60, 360, 1440].map(m => (
          <button key={m} onClick={() => setWindow(m)} style={{
            padding: '4px 12px', borderRadius: 4, cursor: 'pointer', fontFamily: 'var(--font-mono)', fontSize: 9, letterSpacing: 1,
            background: window === m ? 'rgba(0,245,255,0.12)' : 'transparent',
            border: `1px solid ${window === m ? 'var(--cyan)' : 'var(--cyan-border)'}`,
            color: window === m ? 'var(--cyan)' : 'var(--text-dim)',
          }}>{m < 60 ? `${m}m` : `${m/60}h`}</button>
        ))}
        <div style={{ flex: 1 }}/>
        {loading && <span style={{ fontFamily:'var(--font-mono)', fontSize:9, color:'var(--text-dim)' }}>UPDATING...</span>}
      </div>

      {/* KPIs */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12, marginBottom: 20 }}>
        <KPICard label="AVG INBOUND"  value={`${totalIn.toFixed(1)}`}  sub="Mbps" color="var(--cyan)"  />
        <KPICard label="AVG OUTBOUND" value={`${totalOut.toFixed(1)}`} sub="Mbps" color="var(--magenta)" />
        <KPICard label="PEAK INBOUND" value={`${maxIn.toFixed(1)}`}    sub="Mbps" color="var(--amber)" />
        <KPICard label="ANOMALIES"    value={anomalies} sub={`of ${data.length} samples`} color="var(--red)" glow={anomalies > 0} />
      </div>

      {/* Main throughput chart */}
      <Panel title="THROUGHPUT · REAL-TIME" style={{ marginBottom: 16 }} action={
        <span style={{ fontFamily:'var(--font-mono)', fontSize:9, color:'var(--green)' }}>● AUTO-REFRESH 15s</span>
      }>
        {loading && data.length === 0 ? <Spinner /> : (
          <ResponsiveContainer width="100%" height={240}>
            <AreaChart data={data}>
              <defs>
                <linearGradient id="g1" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%"  stopColor="#00f5ff" stopOpacity={0.4}/>
                  <stop offset="95%" stopColor="#00f5ff" stopOpacity={0}/>
                </linearGradient>
                <linearGradient id="g2" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%"  stopColor="#ff00aa" stopOpacity={0.4}/>
                  <stop offset="95%" stopColor="#ff00aa" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <XAxis dataKey="timestamp" tick={{ fill:'#3d5a73', fontSize:9, fontFamily:'var(--font-mono)' }} tickFormatter={v => v?.slice(11,16)||''} />
              <YAxis tick={{ fill:'#3d5a73', fontSize:9, fontFamily:'var(--font-mono)' }} tickFormatter={v => `${v}M`} />
              <Tooltip content={<CTooltip />} />
              <Area type="monotone" dataKey="inbound_mbps"  stroke="#00f5ff" fill="url(#g1)" name="Inbound Mbps"  strokeWidth={2}/>
              <Area type="monotone" dataKey="outbound_mbps" stroke="#ff00aa" fill="url(#g2)" name="Outbound Mbps" strokeWidth={2}/>
            </AreaChart>
          </ResponsiveContainer>
        )}
      </Panel>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
        {/* Packets */}
        <Panel title="PACKET RATE">
          <ResponsiveContainer width="100%" height={180}>
            <LineChart data={data}>
              <XAxis dataKey="timestamp" tick={{ fill:'#3d5a73', fontSize:8, fontFamily:'var(--font-mono)' }} tickFormatter={v => v?.slice(11,16)||''} />
              <YAxis tick={{ fill:'#3d5a73', fontSize:9, fontFamily:'var(--font-mono)' }} />
              <Tooltip content={<CTooltip />} />
              <Line type="monotone" dataKey="packets_in"  stroke="var(--cyan)"   name="Packets In"  dot={false} strokeWidth={1.5}/>
              <Line type="monotone" dataKey="packets_out" stroke="var(--purple)"  name="Packets Out" dot={false} strokeWidth={1.5}/>
            </LineChart>
          </ResponsiveContainer>
        </Panel>

        {/* Errors & Dropped */}
        <Panel title="ERRORS & DROPS">
          <ResponsiveContainer width="100%" height={180}>
            <BarChart data={data.slice(-30)}>
              <XAxis dataKey="timestamp" tick={{ fill:'#3d5a73', fontSize:8, fontFamily:'var(--font-mono)' }} tickFormatter={v => v?.slice(11,16)||''} />
              <YAxis tick={{ fill:'#3d5a73', fontSize:9, fontFamily:'var(--font-mono)' }} />
              <Tooltip content={<CTooltip />} />
              <Bar dataKey="errors"  name="Errors"  fill="var(--red)"   radius={[2,2,0,0]} />
              <Bar dataKey="dropped" name="Dropped" fill="var(--amber)" radius={[2,2,0,0]} />
            </BarChart>
          </ResponsiveContainer>
        </Panel>
      </div>
    </div>
  )
}
