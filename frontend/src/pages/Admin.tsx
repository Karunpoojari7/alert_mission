import { useEffect, useState } from 'react'
import { api } from '../api/client'
import { Panel, KPICard, CyberBtn, Spinner } from '../components/ui'
import { useAuth } from '../stores'
import toast from 'react-hot-toast'

const NEARBY_INCIDENTS = [
  { region: 'Mumbai Subnet', alert: 'API Brute Force', time: '2m ago', severity: 'high' },
  { region: 'Cloud Node 01', alert: 'DDoS Traffic Spike', time: '14m ago', severity: 'critical' },
  { region: 'Bengaluru DC', alert: 'Identity Theft Cluster', time: '1h ago', severity: 'medium' },
  { region: 'Internal DB', alert: 'SQL Query Anomaly', time: '3h ago', severity: 'low' },
]

export default function Admin() {
  const { user } = useAuth()
  const [stats, setStats]   = useState<any>(null)
  const [users, setUsers]   = useState<any[]>([])
  const [audit, setAudit]   = useState<any[]>([])
  const [loading, setLoading] = useState(false)
  const [isLive, setIsLive] = useState(true)

  const load = async () => {
    // Only super_admin can actually fetch this, but for demo we simulate if fails
    setLoading(true)
    try {
      const uRes = await api.get('/api/admin/users')
      setUsers(uRes.data.users || [])
      const aRes = await api.get('/api/admin/audit?limit=20')
      setAudit(aRes.data.logs || [])
    } catch {
      // Mock data for hackathon demo if backend is offline
      setUsers([
        { id: 1, name: 'Admin User', email: 'admin@netwatch.ai', role: 'super_admin', is_active: true },
        { id: 2, name: 'Security Analyst', email: 'analyst@alerta.ai', role: 'security_analyst', is_active: true },
        { id: 3, name: 'Trial User', email: 'test@user.com', role: 'viewer', is_active: false },
      ])
      setAudit([
        { action: 'LOGIN_SUCCESS', details: 'User admin@netwatch.ai logged in', created_at: new Date().toISOString() },
        { action: 'SCAN_STARTED', details: 'New link analysis initiated', created_at: new Date().toISOString() },
        { action: 'THREAT_BLOCKED', details: 'Malicious domain neutralized', created_at: new Date().toISOString() },
      ])
    }
    finally { setLoading(false) }
  }

  useEffect(() => { 
    load();
    
    // Inject Leaflet Assets
    if (!(window as any).L) {
      const link = document.createElement('link');
      link.rel = 'stylesheet';
      link.href = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css';
      document.head.appendChild(link);

      const script = document.createElement('script');
      script.src = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js';
      script.async = true;
      script.onload = () => initMap();
      document.body.appendChild(script);
    } else {
      initMap();
    }

    function initMap() {
      const L = (window as any).L;
      if (!L || !isLive) return;
      
      const container = L.DomUtil.get('leaflet-map');
      if (container != null) { (container as any)._leaflet_id = null; }

      const map = L.map('leaflet-map', { zoomControl: false }).setView([20.5937, 78.9629], 4);
      
      // Cyber-style Dark Tiles
      L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
        attribution: '&copy; NetWatch AI'
      }).addTo(map);

      // India Hotspots
      const spots = [
        { loc: [19.0760, 72.8777], label: 'Mumbai - API Attack', sev: 'critical' },
        { loc: [12.9716, 77.5946], label: 'Bengaluru - SQL Injection', sev: 'high' },
        { loc: [28.6139, 77.2090], label: 'Delhi - Identity Theft', sev: 'critical' },
        { loc: [17.3850, 78.4867], label: 'Hyderabad - DDoS Node', sev: 'medium' },
        { loc: [22.5726, 88.3639], label: 'Kolkata - Phishing Cluster', sev: 'high' }
      ];

      spots.forEach(s => {
        L.circleMarker(s.loc, {
          radius: 8,
          fillColor: SEV_C[s.sev] || 'var(--alerta-mint)',
          color: '#fff',
          weight: 1,
          opacity: 1,
          fillOpacity: 0.8
        }).addTo(map).bindPopup(`<b style="color:#000">${s.label}</b>`);
      });
    }
  }, [user, isLive]);

  // Only allow authorized administrative clearance
  if (user?.role !== 'super_admin' && user?.role !== 'admin') {
    return (
      <div style={{ height:'100%', display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', gap:24, animation: 'float-up 0.4s ease' }}>
        <div style={{ fontSize:80, filter:'drop-shadow(0 0 20px rgba(255,45,85,0.4))' }}>🚫</div>
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontFamily:'var(--font-display)', fontSize:28, fontWeight:900, color:'var(--critical)', letterSpacing:6 }}>ACCESS DENIED</div>
          <div style={{ fontSize:14, color:'var(--text-ghost)', fontWeight: 600, marginTop: 12 }}>ADMINISTRATIVE CLEARANCE LEVEL C0 REQUIRED</div>
        </div>
        <CyberBtn onClick={() => window.history.back()}>GO BACK</CyberBtn>
      </div>
    )
  }

  const toggleUser = (id: number) => {
    setUsers(users.map(u => u.id === id ? { ...u, is_active: !u.is_active } : u))
    toast.success('User status updated in local registry')
  }

  const SEV_C: Record<string,string> = { critical:'var(--critical)', high:'var(--warning)', medium:'var(--alerta-mint)', low:'var(--text-ghost)' }

  return (
    <div style={{ padding: 32, display:'flex', flexDirection:'column', gap: 32, animation: 'float-up 0.4s ease-out' }}>
      
      {/* Header HUD */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <h1 style={{ fontSize: 32, fontWeight: 900 }}>Admin <span style={{ color: 'var(--alerta-mint)' }}>Control Center</span></h1>
            <p style={{ color: 'var(--text-secondary)', marginTop: 8 }}>Global platform health, user registry, and regional threat monitoring.</p>
          </div>
          <div style={{ display: 'flex', gap: 16 }}>
            <button 
              onClick={() => { setIsLive(!isLive); toast(`Live monitoring ${!isLive ? 'Enabled' : 'Disabled'}`); }}
              style={{
                padding: '12px 24px', borderRadius: 12, border: '1px solid var(--border-lite)',
                background: isLive ? 'rgba(153, 242, 209, 0.05)' : 'transparent',
                color: isLive ? 'var(--alerta-mint)' : 'var(--text-muted)', fontWeight: 700, cursor: 'pointer', transition: '0.2s'
              }}>
              {isLive ? '● LIVE MONITORING' : 'OFFLINE MODE'}
            </button>
            <CyberBtn onClick={load}>REFRESH SYSTEM</CyberBtn>
          </div>
      </div>

      <div style={{ display:'grid', gridTemplateColumns:'repeat(5,1fr)', gap:20 }}>
        <KPICard label="PLATFORM STATUS" value="NOMINAL" color="var(--alerta-mint)" glow />
        <KPICard label="TOTAL USERS"     value={users.length} />
        <KPICard label="ACTIVE SESSIONS" value="42" />
        <KPICard label="SYSTEM LOAD"    value="12%" />
        <KPICard label="API UPTIME"     value="99.9%" />
      </div>

        {/* Live Global Threat Map (Leaflet.js) */}
        <Panel title="GLOBAL THREAT VECTOR MONITORING" action={<div style={{ display:'flex', alignItems: 'center', gap: 6 }}><div style={{ width: 8, height: 8, borderRadius:'50%', background:'var(--alerta-mint)', animation:'pulse-teal 1s infinite' }}/> <span style={{ fontSize:10, fontWeight:900, color:'var(--alerta-mint)' }}>SYSTEMS NOMINAL</span> </div>}>
          <div id="leaflet-map" style={{ height: 450, background: '#050505', borderRadius: 24, position: 'relative', overflow: 'hidden', border: '1px solid rgba(255,255,255,0.05)' }}>
             {/* Leaflet Injected Here via Script */}
             {!isLive && <div style={{ position: 'absolute', inset: 0, zIndex: 1000, background: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(4px)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-ghost)', fontWeight: 800 }}>MAP OFFLINE • ENABLE LIVE MONITORING</div>}
             
             <div style={{ position: 'absolute', bottom: 20, right: 20, background: 'rgba(0,0,0,0.85)', padding: '16px 24px', borderRadius: 16, border: '1px solid var(--border-lite)', fontSize: 11, zIndex: 1100, backdropFilter: 'blur(10px)' }}>
                <div style={{ color: 'var(--text-muted)', marginBottom: 6, fontWeight: 900, letterSpacing: 1 }}>NODE TELEMETRY</div>
                <div style={{ fontWeight: 900, color: 'var(--alerta-mint)', fontSize: 16 }}>12.4 GBPS <span style={{ color: 'var(--warning)', marginLeft: 8, fontSize: 12 }}>+2.4%</span></div>
                <div style={{ marginTop: 12, display: 'flex', gap: 12 }}>
                   <div style={{ display:'flex', alignItems: 'center', gap: 6 }}><div style={{ width: 8, height: 8, borderRadius: '50%', background: 'var(--critical)' }} /> <span style={{ opacity: 0.6 }}>CRITICAL</span></div>
                   <div style={{ display:'flex', alignItems: 'center', gap: 6 }}><div style={{ width: 8, height: 8, borderRadius: '50%', background: 'var(--warning)' }} /> <span style={{ opacity: 0.6 }}>WARNING</span></div>
                </div>
             </div>
          </div>
        </Panel>

        {/* User Registry & Regional Incidents Container */}
        <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:24 }}>
          {/* User Registry */}
          <Panel title="USER REGISTRY & ACCESS">
            <div style={{ display:'flex', flexDirection:'column', gap:12, maxHeight:300, overflowY:'auto' }}>
              {users.map((u: any) => (
                <div key={u.id} style={{ 
                  display:'flex', alignItems:'center', gap:16, padding:14, 
                  background:'rgba(255,255,255,0.02)', borderRadius:16, border:'1px solid var(--border-lite)'
                }}>
                  <div style={{ width:36, height:36, borderRadius:10, background:'var(--gradient-main)', display:'flex', alignItems:'center', justifyContent:'center', fontSize:14, fontWeight:900, color: '#000' }}>{u.name?.charAt(0)}</div>
                  <div style={{ flex:1 }}><div style={{ fontSize:14, fontWeight:700 }}>{u.name}</div><div style={{ fontSize:11, color:'var(--text-muted)' }}>{u.email}</div></div>
                  <button onClick={() => toggleUser(u.id)} style={{ background:'none', border:'none', cursor:'pointer', fontSize:10, color: u.is_active ? 'var(--alerta-mint)' : 'var(--critical)', fontWeight: 800 }}>{u.is_active ? 'DEACTIVATE' : 'ACTIVATE'}</button>
                </div>
              ))}
            </div>
          </Panel>

          {/* Incidents Feed */}
          <Panel title="REGIONAL INCIDENT FEED">
            <div style={{ display:'flex', flexDirection:'column', gap:10 }}>
              {NEARBY_INCIDENTS.map((inc, i) => (
                <div key={i} style={{ padding:14, borderRadius:16, background:'var(--bg-base)', borderLeft:`4px solid ${SEV_C[inc.severity]}` }}>
                  <div style={{ display:'flex', justifyContent:'space-between', marginBottom: 4 }}>
                    <div style={{ fontWeight:800, fontSize:12 }}>{inc.alert.toUpperCase()}</div>
                    <div style={{ fontSize:10, color:'var(--text-ghost)' }}>{inc.time}</div>
                  </div>
                  <div style={{ fontSize:11, color:'var(--text-muted)' }}>{inc.region} • <span style={{ color: SEV_C[inc.severity], fontWeight: 900 }}>{inc.severity.toUpperCase()}</span></div>
                </div>
              ))}
            </div>
          </Panel>
        </div>

      <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:24 }}>
        {/* Audit Log */}
        <Panel title="SECURITY AUDIT LOG">
          <div style={{ display:'flex', flexDirection:'column', gap:8, maxHeight:300, overflowY:'auto' }}>
            {audit.map((a: any, i: number) => (
              <div key={i} style={{ 
                padding: 16, background:'rgba(255,255,255,0.02)', borderRadius:12, 
                border:'1px solid var(--border-lite)', display:'flex', justifyContent:'space-between', alignItems: 'center'
              }}>
                <div>
                  <div style={{ fontSize:12, fontWeight: 800, color:'var(--alerta-mint)', letterSpacing:1 }}>{a.action}</div>
                  <div style={{ fontSize:13, color:'var(--text-secondary)', fontWeight: 600, marginTop: 4 }}>{a.details}</div>
                </div>
                <div style={{ fontSize:11, color:'var(--text-ghost)', fontWeight: 700 }}>{new Date(a.created_at).toLocaleTimeString()}</div>
              </div>
            ))}
          </div>
        </Panel>

        {/* Integrity Controls */}
        <Panel title="EXECUTIVE INTEGRITY OVERVIEW">
          <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:16 }}>
            {[
              { label:'System Integrity', status:'99.9%', color: 'var(--alerta-mint)' },
              { label:'Neural Latency',  status:'42ms',  color: 'var(--alerta-mint)' },
              { label:'Database Sync',  status:'ONLINE', color: 'var(--alerta-mint)' },
              { label:'Encryption',     status:'AES-GCM', color: 'var(--alerta-mint)' },
            ].map(ctrl => (
              <div key={ctrl.label} style={{ padding:20, background:'var(--bg-base)', border:'1px solid var(--border-lite)', borderRadius:16 }}>
                <div style={{ fontSize:11, fontWeight: 800, color:'var(--text-muted)', marginBottom:8, letterSpacing: 1 }}>{ctrl.label.toUpperCase()}</div>
                <div style={{ fontSize:20, fontWeight:900, color: ctrl.color }}>{ctrl.status}</div>
              </div>
            ))}
          </div>
          <CyberBtn style={{ width:'100%', marginTop:24 }}>EXPORT EXECUTIVE SECURITY AUDIT (JSON)</CyberBtn>
        </Panel>
      </div>
      
      <style>{`
        #leaflet-map .leaflet-control-attribution { display: none; }
        #leaflet-map .leaflet-popup-content-wrapper { background: #fff; borderRadius: 12px; font-family: inherit; }
        .leaflet-container { background: transparent !important; }
        @keyframes float-up { from { opacity: 0; transform: translateY(20px); } to { opacity: 1; transform: translateY(0); } }
        @keyframes pulse-mod { 0% { transform: scale(1); opacity: 0.8; } 50% { transform: scale(1.2); opacity: 1; } 100% { transform: scale(1); opacity: 0.8; } }
        @keyframes pulse-teal { 0% { opacity: 0.4; } 50% { opacity: 1; } 100% { opacity: 0.4; } }
      `}</style>
    </div>
  )
}
