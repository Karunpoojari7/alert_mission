import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Panel, KPICard, CyberBtn } from '../components/ui'
import { AreaChart, Area, ResponsiveContainer, XAxis, Tooltip } from 'recharts'

const MOCK_DATA = [
  { time: '08:00', v: 45 }, { time: '10:00', v: 72 }, { time: '12:00', v: 65 }, 
  { time: '14:00', v: 89 }, { time: '16:00', v: 95 }, { time: '18:00', v: 68 }, 
  { time: '20:00', v: 54 }
]

function CountUp({ end, duration = 2000 }: { end: number, duration?: number }) {
  const [count, setCount] = useState(0)
  useEffect(() => {
    let start = 0
    const step = end / (duration / 16)
    const timer = setInterval(() => {
      start += step
      if (start >= end) {
        setCount(end)
        clearInterval(timer)
      } else {
        setCount(Math.floor(start))
      }
    }, 16)
    return () => clearInterval(timer)
  }, [end])
  return <>{count.toLocaleString()}</>
}

export default function Dashboard() {
  const navigate = useNavigate()
  const [liveThreats, setLiveThreats] = useState(12)
  const [scans, setScans] = useState(2148)

  useEffect(() => {
    const itv = setInterval(() => {
      setScans(s => s + Math.floor(Math.random() * 2))
      if (Math.random() > 0.8) setLiveThreats(t => t + 1)
    }, 5000)
    return () => clearInterval(itv)
  }, [])

  return (
    <div style={{ padding: 40, display: 'flex', flexDirection: 'column', gap: 40 }}>
       
       <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }} className="animate-entrance">
          <div>
            <h1 className="glitch-text shimmer-text" style={{ fontSize: 42, fontWeight: 900, letterSpacing: -1 }}>Security Status: <span style={{ color: 'var(--alerta-mint)' }}>OPTIMIZED</span></h1>
            <p style={{ color: 'var(--text-secondary)', marginTop: 8, fontSize: 16 }}>Your neural protection engine is active and monitoring <span style={{ color: '#fff', fontWeight: 800 }}>14</span> active threat vectors.</p>
          </div>
          <CyberBtn onClick={() => navigate('/alerta')}>INITIATE NEW SCAN</CyberBtn>
       </div>

       {/* Interactive KPI Grid */}
       <div style={{ 
         display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 24
       }} className="animate-entrance">
          <KPICard 
            label="PROTECTION LEVEL" value="HIGH-SEC" sub="Neural hardening active" glow 
            onClick={() => navigate('/safety')}
          />
          <KPICard 
            label="TOTAL SCANS" value={scans} sub="+314 this session" 
            onClick={() => navigate('/traffic')}
          />
          <KPICard 
            label="ACTIVE THREATS" value={liveThreats} sub="Domestic clusters" color="var(--critical)" 
            onClick={() => navigate('/safety')}
          />
          <KPICard 
            label="AI ACCURACY" value="99.4%" sub="BERT-v4 Synthetic Intel" 
            onClick={() => navigate('/ai')}
          />
       </div>

       {/* Main Functional Grid */}
       <div style={{ 
         display: 'grid', gridTemplateColumns: '1.4fr 1fr', gap: 32
       }} className="animate-entrance">
          {/* Quick Action Panel */}
          <Panel title="NEURAL ANALYSIS HUB">
             <div style={{ 
                height: 240, border: '1px dashed var(--border-lite)', borderRadius: 28, 
                display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', 
                background: 'rgba(255,255,255,0.01)', gap: 16, transition: '0.3s', cursor: 'pointer',
                position: 'relative', overflow: 'hidden'
             }} 
             onMouseEnter={e => e.currentTarget.style.background = 'rgba(29, 233, 182, 0.03)'}
             onMouseLeave={e => e.currentTarget.style.background = 'rgba(255,255,255,0.01)'}
             onClick={() => navigate('/alerta')}
             >
                <div style={{ fontSize: 54, animation: 'pulse-teal 2s infinite' }}>⚡</div>
                <div style={{ fontWeight: 800, fontSize: 18, textAlign: 'center' }}>
                  Drop content or paste suspicious URLs<br/>
                  <span style={{ fontSize: 12, color: 'var(--text-muted)', fontWeight: 600, letterSpacing: 1 }}>SYSTEM READY FOR DEEP OCR / NLP EXTRACTION</span>
                </div>
                <CyberBtn small style={{ pointerEvents: 'none' }}>LAUNCH ANALYZER</CyberBtn>
             </div>
             <div style={{ marginTop: 32 }}>
                <div style={{ fontSize: 11, fontWeight: 900, color: 'var(--text-muted)', marginBottom: 20, display: 'flex', justifyContent: 'space-between', letterSpacing: 1 }}>
                  <span>NEURAL THROUGHPUT MONITOR</span>
                  <span style={{ color: 'var(--alerta-mint)' }}>LIVE STREAMING</span>
                </div>
                <div style={{ height: 120 }}>
                   <ResponsiveContainer>
                      <AreaChart data={MOCK_DATA}>
                         <defs>
                            <linearGradient id="clr" x1="0" y1="0" x2="0" y2="1">
                               <stop offset="5%" stopColor="var(--alerta-mint)" stopOpacity={0.2}/>
                               <stop offset="95%" stopColor="var(--alerta-mint)" stopOpacity={0}/>
                            </linearGradient>
                         </defs>
                         <Tooltip 
                            contentStyle={{ background: '#080a16', border: '1px solid var(--border-main)', borderRadius: 12, fontSize: 11, fontWeight: 800 }}
                            itemStyle={{ color: 'var(--alerta-mint)' }}
                         />
                         <Area type="monotone" dataKey="v" stroke="var(--alerta-mint)" fill="url(#clr)" strokeWidth={3} />
                      </AreaChart>
                   </ResponsiveContainer>
                </div>
             </div>
          </Panel>

          {/* Dynamic Feed Panel */}
          <Panel title="THREAT INTEL FEED" action={<button style={{ background: 'transparent', border: 'none', color: 'var(--alerta-mint)', fontWeight: 800, fontSize: 11, cursor: 'pointer' }}>SYNC NOW</button>}>
             <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
                {[
                   { label: 'BANK FRAUD', desc: 'New SMS pattern using "Urgent KYC" hooks.', time: '2m ago', severity: 'critical' },
                   { label: 'TG BOT SCAN', desc: 'Telegram bots offering fake airdrops rising.', time: '1h ago', severity: 'warning' },
                   { label: 'JOB SCAM', desc: 'Remote hiring fraud targeting IT freshers.', time: '3h ago', severity: 'warning' },
                ].map((item, i) => (
                   <div key={i} 
                   onClick={() => navigate('/safety')}
                   className={`hover-lift interactive-card ${item.severity === 'critical' ? 'card-high-risk' : ''}`}
                   style={{ 
                     padding: '24px', borderRadius: 28, background: 'var(--bg-base)', 
                     border: '1px solid var(--border-lite)', cursor: 'pointer', transition: '0.4s'
                   }}
                   >
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 12 }}>
                         <span style={{ 
                           fontSize: 10, fontWeight: 900, color: item.severity === 'critical' ? 'var(--critical)' : 'var(--alerta-mint)', 
                           letterSpacing: 2, background: item.severity === 'critical' ? 'rgba(255,68,68,0.1)' : 'rgba(29, 233, 182, 0.1)',
                           padding: '5px 12px', borderRadius: 8
                         }}>{item.label}</span>
                         <span style={{ fontSize: 11, color: 'var(--text-ghost)', fontWeight: 800 }}>{item.time}</span>
                      </div>
                      <p style={{ fontSize: 16, color: 'var(--text-primary)', fontWeight: 700, lineHeight: 1.5 }}>{item.desc}</p>
                   </div>
                ))}
             </div>
          </Panel>
       </div>

       {/* Interactive Status Footer */}
       <div style={{ 
            padding: '24px 40px', borderRadius: 32, background: 'var(--bg-surface)', 
            border: '1px solid var(--border-lite)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' 
       }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 24 }}>
             <div className="status-dot-pulse" style={{ 
               width: 14, height: 14, borderRadius: '50%', background: 'var(--alerta-mint)', 
               boxShadow: '0 0 15px var(--alerta-mint)'
             }} />
             <div style={{ fontSize: 16, fontWeight: 800, letterSpacing: 0.5 }}>
               Alerta Cloud Neural Engine <span style={{ color: 'var(--alerta-mint)' }}>v4.2.0-PRO</span>
               <span style={{ color: 'var(--text-muted)', fontWeight: 600, marginLeft: 16, fontFamily: 'var(--font-mono)' }}>— LATENCY: 42MS</span>
             </div>
          </div>
          <div style={{ fontSize: 11, color: 'var(--text-muted)', fontWeight: 900, letterSpacing: 2 }}>
            LAST DB SYNC: <span style={{ color: 'rgba(255,255,255,0.85)', fontFamily: 'var(--font-data)' }}>{new Date().toLocaleTimeString()}</span>
          </div>
       </div>

    </div>
  )
}
