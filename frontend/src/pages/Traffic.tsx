import { useState, useEffect } from 'react'
import { Panel, KPICard, CyberBtn } from '../components/ui'
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, Cell } from 'recharts'
import toast from 'react-hot-toast'

const DATA = [
  { time: '00:00', scans: 45, scams: 12 },
  { time: '04:00', scans: 32, scams: 8 },
  { time: '08:00', scans: 89, scams: 34 },
  { time: '12:00', scans: 142, scams: 56 },
  { time: '16:00', scans: 180, scams: 72 },
  { time: '20:00', scans: 110, scams: 28 },
  { time: '23:59', scans: 65, scams: 15 },
]

const VECTOR_DATA = [
  { name: 'Phishing', val: 120, color: 'var(--alerta-mint)' },
  { name: 'Job Scam', val: 80,  color: 'var(--alerta-mint)' },
  { name: 'Crypto',   val: 65,  color: 'var(--warning)' },
  { name: 'KYC Fraud', val: 40, color: 'var(--warning)' },
  { name: 'Identity',  val: 25, color: 'var(--critical)' },
]

export default function Analytics() {
  const [activeSegment, setActiveSegment] = useState('Real-time')
  const [chartData, setChartData] = useState(DATA)
  const [vectorData, setVectorData] = useState(VECTOR_DATA)

  useEffect(() => {
    // Dynamic chart logic
    if (activeSegment === 'Real-time') {
      setChartData(DATA)
      setVectorData(VECTOR_DATA)
    } else {
      // Simulate historical growth
      setChartData(DATA.map(d => ({ ...d, scans: d.scans * 4.5, scams: d.scams * 5.2 })))
      setVectorData(VECTOR_DATA.map(v => ({ ...v, val: v.val * 3.8 })))
    }
  }, [activeSegment])
  const [stats, setStats] = useState({ analyzed: '1,242', prevented: '384', reports: '142', nodes: '52' })

  // Simulate dynamic data updates based on time segment
  useEffect(() => {
    if (activeSegment === 'Real-time') {
      setStats({ analyzed: '1,242', prevented: '384', reports: '142', nodes: '52' })
    } else if (activeSegment === '7 Days') {
      setStats({ analyzed: '8,429', prevented: '2,941', reports: '642', nodes: '124' })
    } else {
      setStats({ analyzed: '42,910', prevented: '14,842', reports: '3,847', nodes: '210' })
    }
  }, [activeSegment])
  const [scannedItems, setScannedItems] = useState([
    { id: 1, tag: 'PHISHING', site: 'bnk-auth-v4.net', risk: 'CRITICAL', time: '2m ago' },
    { id: 2, tag: 'JOB SCAM', site: 'global-remote-hr.com', risk: 'HIGH', time: '14m ago' },
    { id: 3, tag: 'IDENTITY', site: 'social-verify-api.org', risk: 'MEDIUM', time: '1h ago' },
    { id: 4, tag: 'CRYPTO',   site: 'solana-airdrop.claim', risk: 'CRITICAL', time: '3h ago' },
  ])

  const deleteScan = (id: number) => {
    setScannedItems(prev => prev.filter(item => item.id !== id))
    toast.success('Record purged from intelligence feed')
  }

  return (
    <div style={{ padding: 32, display: 'flex', flexDirection: 'column', gap: 32, animation: 'float-up 0.4s ease-out' }}>
      
      {/* Header Interactivity */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <h1 style={{ fontSize: 32, fontWeight: 900 }}>Threat <span style={{ color: 'var(--alerta-mint)' }}>Intelligence</span></h1>
            <p style={{ color: 'var(--text-secondary)', marginTop: 8 }}>Deep analysis of detected scam vectors and global network health.</p>
          </div>
          <div style={{ display: 'flex', background: 'var(--bg-surface)', padding: 6, borderRadius: 12, border: '1px solid var(--border-lite)' }}>
            {['Real-time', '7 Days', '30 Days'].map(t => (
              <button 
                key={t}
                onClick={() => setActiveSegment(t)}
                style={{
                  padding: '8px 24px', borderRadius: 8, border: 'none',
                  background: activeSegment === t ? 'var(--gradient-main)' : 'transparent',
                  color: activeSegment === t ? '#000' : 'var(--text-muted)',
                  fontWeight: 700, cursor: 'pointer', fontSize: 13, transition: '0.2s'
                }}
              >{t}</button>
            ))}
          </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 20 }}>
        <KPICard label="TOTAL ANALYZED"   value={stats.analyzed} sub={activeSegment === 'Real-time' ? "+12% today" : "+18% this period"} glow />
        <KPICard label="SCAMS PREVENTED"  value={stats.prevented} sub="98.2% Accuracy" />
        <KPICard label="REPORTS FILED"   value={stats.reports}   sub="Legal actions active" />
        <KPICard label="ACTIVE NODES"    value={stats.nodes}     sub="Geo-distributed" />
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: 24 }}>
        {/* Activity Chart */}
        <Panel title="SECURITY SCAN ACTIVITY (24H)" action={<span style={{ color: 'var(--alerta-mint)', fontSize: 10, fontWeight: 900 }}>REAL-TIME FEED</span>}>
          <div style={{ height: 350, width: '100%', marginTop: 24 }}>
            <ResponsiveContainer>
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient id="g1" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="var(--alerta-mint)" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="var(--alerta-mint)" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.03)" vertical={false} />
                <XAxis dataKey="time" stroke="var(--text-ghost)" fontSize={11} tickLine={false} axisLine={false} />
                <YAxis stroke="var(--text-ghost)" fontSize={11} tickLine={false} axisLine={false} />
                <Tooltip 
                  contentStyle={{ background: '#050505', border: '1px solid var(--border-main)', borderRadius: 16, boxShadow: 'var(--shadow-md)' }}
                  itemStyle={{ fontSize: 13, fontWeight: 800 }}
                />
                <Area type="monotone" dataKey="scans" stroke="var(--alerta-mint)" strokeWidth={4} fillOpacity={1} fill="url(#g1)" />
                <Area type="monotone" dataKey="scams" stroke="var(--critical)" strokeWidth={2} fill="transparent" strokeDasharray="6 3" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Panel>

        {/* Global Distribution */}
        <Panel title="THREAT VECTOR DISTRIBUTION">
          <div style={{ height: 350, width: '100%', marginTop: 24 }}>
            <ResponsiveContainer>
              <BarChart data={vectorData}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.03)" vertical={false} />
                <XAxis dataKey="name" stroke="var(--text-ghost)" fontSize={11} tickLine={false} axisLine={false} />
                <YAxis stroke="var(--text-ghost)" fontSize={11} tickLine={false} axisLine={false} />
                <Tooltip 
                  cursor={{ fill: 'rgba(255,255,255,0.02)' }}
                  contentStyle={{ background: '#050505', border: '1px solid var(--border-main)', borderRadius: 16 }}
                />
                <Bar dataKey="val" radius={[8, 8, 0, 0]} barSize={45}>
                   {vectorData.map((entry, index) => (
                     <Cell key={`cell-${index}`} fill={entry.color} />
                   ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Panel>
      </div>

      {/* India Cyber Threat Landscape Section */}
      <h2 style={{ fontSize: 24, fontWeight: 900, marginBottom: -10 }}>INDIA <span style={{ color: 'var(--alerta-mint)' }}>THREAT LANDSCAPE</span></h2>
      
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.5fr', gap: 24 }}>
        {/* Top States Chart */}
        <Panel title="REGIONAL HOTSPOTS (TOP STATES)" action={<div style={{ fontSize: 10, fontWeight: 900, color: 'var(--alerta-mint)' }}>SOURCE: NCRP DATA SYNC [LIVE]</div>}>
          <div style={{ height: 350, width: '100%', marginTop: 24 }}>
             <ResponsiveContainer>
               <BarChart layout="vertical" data={[
                 { name: 'Maharashtra', val: 1420,  c: 'var(--critical)' },
                 { name: 'Karnataka',   val: 1280,  c: 'var(--warning)' },
                 { name: 'Uttar Pradesh', val: 1100, c: '#FFD60A' },
                 { name: 'Telangana',   val: 950,   c: 'var(--alerta-mint)' },
                 { name: 'Delhi NCR',   val: 880,   c: 'var(--alerta-mint)' }
               ]}>
                 <XAxis type="number" hide />
                 <YAxis dataKey="name" type="category" stroke="var(--text-ghost)" fontSize={11} width={100} tickLine={false} axisLine={false} />
                 <Tooltip cursor={{ fill: 'rgba(255,255,255,0.01)' }} contentStyle={{ background: '#000', border: '1px solid var(--border-lite)' }} />
                 <Bar dataKey="val" radius={[0, 8, 8, 0]} barSize={30}>
                   {[1,2,3,4,5].map((_, i) => (
                     <Cell key={i} fill={['var(--critical)', 'var(--warning)', '#FFD60A', 'var(--alerta-mint)', 'var(--alerta-mint)'][i]} />
                   ))}
                 </Bar>
               </BarChart>
             </ResponsiveContainer>
          </div>
        </Panel>

        {/* India Specific Scam Vectors */}
        <Panel title="INDIA-SPECIFIC VECTOR ANALYSIS">
           <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 16, marginTop: 12 }}>
             {[
               { l: 'WhatsApp Job Scams', v: activeSegment === 'Real-time' ? '42%' : '842', trend: '+12%', desc: 'Fake remote job offers via messaging apps.' },
               { l: 'UPI Pin-Request',   v: activeSegment === 'Real-time' ? '28%' : '560', trend: '+5%',  desc: 'Malicious payment request links disguised as rewards.' },
               { l: 'KYC / Bank Alert',  v: activeSegment === 'Real-time' ? '18%' : '320', trend: '-2%',  desc: 'SMS-based credential harvesting for top Indian banks.' },
               { l: 'Free Gift / Spin',  v: activeSegment === 'Real-time' ? '12%' : '210', trend: '+8%',  desc: 'Viral links promising free iPhone/Rewards.' },
             ].map(v => (
               <div key={v.l} style={{ padding: 24, borderRadius: 24, background: 'rgba(255,255,255,0.02)', border: '1px solid var(--border-lite)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 12 }}>
                     <div style={{ fontSize: 13, fontWeight: 800, color: '#fff' }}>{v.l}</div>
                     <div style={{ fontSize: 11, fontWeight: 900, color: v.trend.startsWith('+') ? 'var(--critical)' : 'var(--alerta-mint)' }}>{v.trend}</div>
                  </div>
                  <div style={{ fontSize: 32, fontWeight: 900, color: 'var(--alerta-mint)', marginBottom: 8 }}>{v.v}</div>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)', lineHeight: 1.4 }}>{v.desc}</div>
               </div>
             ))}
           </div>
        </Panel>
      </div>

      <div style={{ 
        padding: 40, borderRadius: 32, background: 'var(--gradient-main)', color: '#000', display: 'flex', justifyContent: 'space-between', alignItems: 'center',
        boxShadow: '0 20px 40px rgba(153, 242, 209, 0.2)'
      }}>
        <div style={{ maxWidth: 500 }}>
          <h2 style={{ fontSize: 28, fontWeight: 900, letterSpacing: -1 }}>INDIAN CYBER HELPLINE</h2>
          <p style={{ fontSize: 16, fontWeight: 600, opacity: 0.8, marginTop: 8 }}>Report financial fraud immediately by calling the national toll-free helpline. Every minute counts.</p>
        </div>
        <div style={{ textAlign: 'right' }}>
           <div style={{ fontSize: 64, fontWeight: 900, lineHeight: 1 }}>1930</div>
           <div style={{ fontSize: 12, fontWeight: 800, letterSpacing: 2 }}>TOLL-FREE / 24X7</div>
        </div>
      </div>

      {/* Interactive Table Feed (Global) */}
      <Panel title="REAL-TIME GLOBAL PATTERN MATCHING">
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {scannedItems.map((row) => (
            <div key={row.id} style={{ 
              display: 'flex', justifyContent: 'space-between', alignItems: 'center', 
              padding: '20px 28px', borderRadius: 20, background: 'var(--bg-base)', border: '1px solid var(--border-lite)',
              transition: '0.2s', cursor: 'pointer'
            }} onMouseEnter={e => e.currentTarget.style.borderColor = 'var(--border-main)'} onMouseLeave={e => e.currentTarget.style.borderColor = 'var(--border-lite)'}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 24 }}>
                <span style={{ 
                  fontSize: 10, fontWeight: 900, padding: '5px 12px', borderRadius: 8, 
                  background: row.risk === 'CRITICAL' ? 'rgba(255,45,85,0.1)' : 'rgba(153, 242, 209, 0.1)',
                  color: row.risk === 'CRITICAL' ? 'var(--critical)' : 'var(--alerta-mint)',
                  border: `1px solid ${row.risk === 'CRITICAL' ? 'rgba(255,45,85,0.2)' : 'var(--border-main)'}`,
                  letterSpacing: 1
                }}>{row.tag}</span>
                <span style={{ fontSize: 16, fontWeight: 700, fontFamily: 'var(--font-mono)', color: 'var(--text-primary)' }}>{row.site}</span>
              </div>
              <div style={{ display: 'flex', gap: 48, alignItems: 'center' }}>
                <span style={{ fontSize: 13, color: 'var(--text-muted)', fontWeight: 600 }}>{row.time}</span>
                <div style={{ width: 120, height: 8, borderRadius: 10, background: 'rgba(255,255,255,0.05)', overflow: 'hidden' }}>
                    <div style={{ 
                        width: row.risk === 'CRITICAL' ? '92%' : row.risk === 'HIGH' ? '75%' : '45%', 
                        height: '100%', 
                        background: row.risk === 'CRITICAL' ? 'var(--critical)' : 'var(--alerta-mint)',
                        boxShadow: `0 0 10px ${row.risk === 'CRITICAL' ? 'var(--critical)' : 'var(--alerta-mint)'}`
                    }} />
                </div>
                <button 
                  onClick={() => deleteScan(row.id)}
                  style={{ background: 'transparent', border: 'none', color: 'var(--text-ghost)', fontSize: 18, cursor: 'pointer' }}
                >🗑️</button>
              </div>
            </div>
          ))}
          {scannedItems.length === 0 && (
            <div style={{ padding: 40, textAlign: 'center', color: 'var(--text-ghost)', fontWeight: 700 }}>FEED PURGED • NO ACTIVE THREATS TRACED</div>
          )}
        </div>
      </Panel>
      <style>{`
        @keyframes float-up { from { opacity: 0; transform: translateY(20px); } to { opacity: 1; transform: translateY(0); } }
      `}</style>
    </div>
  )
}
