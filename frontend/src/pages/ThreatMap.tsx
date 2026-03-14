import { useEffect, useState, useRef } from 'react'
import { api } from '../api/client'
import { Panel, KPICard } from '../components/ui'

const WORLD_SVG_SIMPLIFIED = `M 10,140 L 55,120 L 80,130 L 105,125 L 125,118 L 155,125 L 170,115 L 190,112 L 220,120 L 250,110 L 280,115 L 310,108 L 340,112 L 360,105 L 385,108 L 410,115 L 430,108 L 450,112 L 475,118 L 500,108 L 520,112 L 545,108 L 565,115 L 590,105 L 610,112 L 640,118 L 660,108 L 685,112 L 710,105 L 730,112 L 750,118 L 775,108 L 800,115 L 830,108 L 855,115 L 880,105 L 900,112 L 920,118 L 940,108 L 960,112 L 980,105 L 1000,112 L 1020,118 L 1040,108`

// Approximate country coords on a 1000x500 map
const COUNTRY_COORDS: Record<string, [number,number]> = {
  'US': [250,180], 'CN': [720,190], 'RU': [680,140], 'DE': [490,160],
  'GB': [460,150], 'IN': [660,220], 'BR': [310,300], 'KR': [750,185],
  'JP': [770,180], 'FR': [475,168], 'CA': [210,150], 'AU': [770,320],
  'NL': [488,155], 'SG': [725,255], 'SE': [502,135], 'UA': [545,158],
  'TR': [570,185], 'NG': [490,255], 'ZA': [530,330], 'MX': [230,225],
}

export default function ThreatMap() {
  const [attacks, setAttacks]     = useState<any[]>([])
  const [topCountries, setTop]    = useState<any[]>([])
  const [stats, setStats]         = useState<any>(null)
  const [hours, setHours]         = useState(24)
  const [hoveredDot, setHovered]  = useState<any>(null)
  const [animDots, setAnimDots]   = useState<any[]>([])

  const load = async () => {
    try {
      const [a, t, s] = await Promise.all([
        api.get(`/api/geomap/attacks?hours=${hours}`),
        api.get('/api/geomap/top-countries'),
        api.get('/api/geomap/heatmap'),
      ])
      setAttacks(a.data.attacks || [])
      setTop(t.data.countries || [])
      setStats(s.data)
    } catch {}
  }

  useEffect(() => { load(); const id = setInterval(load, 30_000); return () => clearInterval(id) }, [hours])

  // Create animated dots from attack data
  useEffect(() => {
    const dots = attacks.slice(0, 40).map((a: any, i: number) => {
      const coords = COUNTRY_COORDS[a.country_code]
      if (!coords) return null
      return {
        id: i, x: coords[0], y: coords[1], country: a.country_code,
        count: a.count, severity: a.severity || 'medium',
        delay: (i * 0.3) % 4,
      }
    }).filter(Boolean)
    setAnimDots(dots)
  }, [attacks])

  const SEV_C: Record<string,string> = { critical:'#ff3355', high:'#ff6622', medium:'#ffaa00', low:'#00f5ff' }
  const totalAttacks = attacks.reduce((s: number, a: any) => s + (a.count || 0), 0)

  return (
    <div style={{ padding:24 }}>
      {/* Controls */}
      <div style={{ display:'flex', alignItems:'center', gap:8, marginBottom:16 }}>
        <span style={{ fontFamily:'var(--font-mono)', fontSize:9, color:'var(--text-dim)', letterSpacing:2 }}>WINDOW:</span>
        {[1,6,24,72,168].map(h => (
          <button key={h} onClick={() => setHours(h)} style={{
            padding:'4px 12px', borderRadius:4, cursor:'pointer', fontFamily:'var(--font-mono)', fontSize:9,
            background: hours === h ? 'rgba(0,245,255,0.12)' : 'transparent',
            border: `1px solid ${hours === h ? 'var(--cyan)' : 'var(--cyan-border)'}`,
            color: hours === h ? 'var(--cyan)' : 'var(--text-dim)',
          }}>{h < 24 ? `${h}h` : `${h/24}d`}</button>
        ))}
      </div>

      {/* KPIs */}
      <div style={{ display:'grid', gridTemplateColumns:'repeat(4,1fr)', gap:12, marginBottom:16 }}>
        <KPICard label="TOTAL ATTACKS"    value={totalAttacks}             color="var(--red)"    glow />
        <KPICard label="UNIQUE SOURCES"   value={attacks.length}           color="var(--amber)"  />
        <KPICard label="TOP COUNTRY"      value={topCountries[0]?.country || '—'} color="var(--cyan)" />
        <KPICard label="ATTACK VECTORS"   value={stats?.unique_categories || '—'} color="var(--purple)" />
      </div>

      <div style={{ display:'grid', gridTemplateColumns:'2fr 1fr', gap:16 }}>
        {/* Map */}
        <Panel title="GLOBAL ATTACK ORIGINS · LIVE">
          <div style={{ position:'relative', background:'var(--bg-void)', borderRadius:6, overflow:'hidden', border:'1px solid var(--cyan-border)' }}>
            <svg viewBox="0 0 1000 500" style={{ width:'100%', height:320 }}>
              {/* Grid lines */}
              {[0,1,2,3,4,5,6,7,8,9,10].map(i => (
                <line key={`h${i}`} x1={0} y1={i*50} x2={1000} y2={i*50} stroke="rgba(0,245,255,0.04)" strokeWidth={1}/>
              ))}
              {[0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20].map(i => (
                <line key={`v${i}`} x1={i*50} y1={0} x2={i*50} y2={500} stroke="rgba(0,245,255,0.04)" strokeWidth={1}/>
              ))}
              {/* Equator */}
              <line x1={0} y1={250} x2={1000} y2={250} stroke="rgba(0,245,255,0.1)" strokeWidth={0.5} strokeDasharray="4,4"/>
              {/* Prime meridian */}
              <line x1={500} y1={0} x2={500} y2={500} stroke="rgba(0,245,255,0.1)" strokeWidth={0.5} strokeDasharray="4,4"/>

              {/* Continents (simplified blobs) */}
              {/* North America */}
              <ellipse cx={250} cy={185} rx={120} ry={90} fill="rgba(0,245,255,0.04)" stroke="rgba(0,245,255,0.12)" strokeWidth={0.5}/>
              {/* Europe */}
              <ellipse cx={490} cy={165} rx={60} ry={55} fill="rgba(0,245,255,0.04)" stroke="rgba(0,245,255,0.12)" strokeWidth={0.5}/>
              {/* Asia */}
              <ellipse cx={690} cy={190} rx={160} ry={100} fill="rgba(0,245,255,0.04)" stroke="rgba(0,245,255,0.12)" strokeWidth={0.5}/>
              {/* Africa */}
              <ellipse cx={500} cy={285} rx={80} ry={100} fill="rgba(0,245,255,0.04)" stroke="rgba(0,245,255,0.12)" strokeWidth={0.5}/>
              {/* South America */}
              <ellipse cx={300} cy={310} rx={65} ry={100} fill="rgba(0,245,255,0.04)" stroke="rgba(0,245,255,0.12)" strokeWidth={0.5}/>
              {/* Australia */}
              <ellipse cx={775} cy={330} rx={70} ry={55} fill="rgba(0,245,255,0.04)" stroke="rgba(0,245,255,0.12)" strokeWidth={0.5}/>

              {/* Target (our network) */}
              <circle cx={500} cy={250} r={8} fill="var(--green)" opacity={0.9}>
                <animate attributeName="r" values="8;14;8" dur="2s" repeatCount="indefinite"/>
                <animate attributeName="opacity" values="0.9;0.3;0.9" dur="2s" repeatCount="indefinite"/>
              </circle>
              <circle cx={500} cy={250} r={4} fill="var(--green)"/>

              {/* Attack dots */}
              {animDots.map((dot: any) => {
                const c = SEV_C[dot.severity] || 'var(--cyan)'
                return (
                  <g key={dot.id}>
                    {/* Attack line */}
                    <line x1={dot.x} y1={dot.y} x2={500} y2={250} stroke={c} strokeWidth={0.5} opacity={0.2} strokeDasharray="4,4"/>
                    {/* Pulsing dot */}
                    <circle cx={dot.x} cy={dot.y} r={4 + Math.min(dot.count/10, 6)} fill={c} opacity={0.7}>
                      <animate attributeName="r" values={`${3 + Math.min(dot.count/10,5)};${6 + Math.min(dot.count/10,8)};${3 + Math.min(dot.count/10,5)}`} dur={`${1.5 + dot.delay}s`} repeatCount="indefinite"/>
                      <animate attributeName="opacity" values="0.7;0.2;0.7" dur={`${1.5 + dot.delay}s`} repeatCount="indefinite"/>
                    </circle>
                    <circle cx={dot.x} cy={dot.y} r={2} fill={c}/>
                    {/* Country label */}
                    <text x={dot.x + 8} y={dot.y - 4} fill={c} fontSize={8} fontFamily="var(--font-mono)">{dot.country}</text>
                  </g>
                )
              })}

              {/* Legend */}
              {Object.entries(SEV_C).map(([sev,c],i) => (
                <g key={sev}>
                  <circle cx={20} cy={460 - i*14} r={4} fill={c}/>
                  <text x={28} y={463 - i*14} fill={c} fontSize={9} fontFamily="var(--font-mono)">{sev.toUpperCase()}</text>
                </g>
              ))}
              <circle cx={20} cy={460 - 4*14} r={4} fill="var(--green)"/>
              <text x={28} y={463 - 4*14} fill="var(--green)" fontSize={9} fontFamily="var(--font-mono)">OUR NETWORK</text>
            </svg>
          </div>
        </Panel>

        {/* Top countries */}
        <Panel title="TOP ATTACK ORIGINS">
          <div style={{ display:'flex', flexDirection:'column', gap:6 }}>
            {topCountries.slice(0,12).map((c: any, i: number) => {
              const pct = topCountries[0]?.count ? (c.count / topCountries[0].count * 100) : 0
              return (
                <div key={c.country}>
                  <div style={{ display:'flex', justifyContent:'space-between', marginBottom:3 }}>
                    <span style={{ fontFamily:'var(--font-mono)', fontSize:10, color:'var(--text-primary)' }}>#{i+1} {c.country}</span>
                    <span style={{ fontFamily:'var(--font-mono)', fontSize:10, color:'var(--cyan)' }}>{c.count}</span>
                  </div>
                  <div style={{ height:3, background:'rgba(0,245,255,0.1)', borderRadius:2 }}>
                    <div style={{ width:`${pct}%`, height:'100%', background: i === 0 ? 'var(--red)' : i < 3 ? 'var(--amber)' : 'var(--cyan)', borderRadius:2, transition:'width 0.5s' }}/>
                  </div>
                </div>
              )
            })}
            {topCountries.length === 0 && (
              <div style={{ textAlign:'center', padding:20, fontFamily:'var(--font-mono)', fontSize:11, color:'var(--text-dim)' }}>
                No attack data yet.<br/>Configure GeoIP DB in .env
              </div>
            )}
          </div>
        </Panel>
      </div>
    </div>
  )
}
