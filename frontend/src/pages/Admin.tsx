import { useEffect, useState } from 'react'
import { api } from '../api/client'
import { Panel, KPICard, CyberBtn, Spinner } from '../components/ui'
import toast from 'react-hot-toast'

export default function Admin() {
  const [stats, setStats]   = useState<any>(null)
  const [users, setUsers]   = useState<any[]>([])
  const [orgs, setOrgs]     = useState<any[]>([])
  const [audit, setAudit]   = useState<any[]>([])
  const [loading, setLoading] = useState(false)
  // New user form
  const [newUser, setNewUser] = useState({ name:'', email:'', password:'', role:'viewer' })

  const load = async () => {
    setLoading(true)
    try {
      const [st, u, o, a] = await Promise.all([
        api.get('/api/admin/stats'),
        api.get('/api/admin/users'),
        api.get('/api/orgs').catch(() => ({ data: { orgs: [] } })),
        api.get('/api/admin/audit?limit=30'),
      ])
      setStats(st.data); setUsers(u.data.users || []); setOrgs(o.data.orgs || []); setAudit(a.data.logs || [])
    } catch {}
    finally { setLoading(false) }
  }

  useEffect(() => { load() }, [])

  const createUser = async () => {
    if (!newUser.name || !newUser.email || !newUser.password) { toast.error('Fill all fields'); return }
    try { await api.post('/api/admin/users', newUser); toast.success('User created'); load(); setNewUser({ name:'', email:'', password:'', role:'viewer' }) }
    catch { toast.error('Failed to create user') }
  }

  const toggleUser = async (id: number, active: boolean) => {
    try { await api.patch(`/api/admin/users/${id}`, { is_active: !active }); load(); toast.success(`User ${active ? 'disabled' : 'enabled'}`) }
    catch { toast.error('Update failed') }
  }

  const ROLE_C: Record<string,string> = { super_admin:'var(--red)', org_admin:'var(--amber)', security_analyst:'var(--cyan)', network_engineer:'var(--purple)', viewer:'var(--text-dim)' }

  return (
    <div style={{ padding:24 }}>
      {loading && !stats ? <Spinner /> : (
        <>
          {/* Stats */}
          <div style={{ display:'grid', gridTemplateColumns:'repeat(5,1fr)', gap:12, marginBottom:20 }}>
            <KPICard label="TOTAL DEVICES"   value={stats?.total_devices  || 0} color="var(--cyan)" />
            <KPICard label="ACTIVE ALERTS"   value={stats?.active_alerts  || 0} color="var(--red)" />
            <KPICard label="ML ANOMALIES 24H" value={stats?.anomalies_24h || 0} color="var(--amber)" />
            <KPICard label="TOTAL USERS"     value={users.length}               color="var(--purple)" />
            <KPICard label="ORGANISATIONS"   value={orgs.length}                color="var(--text-secondary)" />
          </div>

          <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:16, marginBottom:16 }}>
            {/* Users */}
            <Panel title="USER MANAGEMENT">
              <div style={{ display:'flex', flexDirection:'column', gap:4, marginBottom:16, maxHeight:280, overflowY:'auto' }}>
                {users.map((u: any) => (
                  <div key={u.id} style={{ display:'flex', alignItems:'center', gap:10, padding:'8px 10px', background:'rgba(255,255,255,0.02)', borderRadius:5, border:'1px solid rgba(255,255,255,0.04)' }}>
                    <div style={{ width:28, height:28, borderRadius:'50%', background:'linear-gradient(135deg,var(--purple),var(--cyan))', display:'flex', alignItems:'center', justifyContent:'center', fontSize:11, fontWeight:700, flexShrink:0 }}>
                      {u.name?.charAt(0)}
                    </div>
                    <div style={{ flex:1, minWidth:0 }}>
                      <div style={{ fontSize:12, fontWeight:600, color:'var(--text-primary)', overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{u.name}</div>
                      <div style={{ fontFamily:'var(--font-mono)', fontSize:9, color:'var(--text-dim)', overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{u.email}</div>
                    </div>
                    <span style={{ fontFamily:'var(--font-mono)', fontSize:8, color: ROLE_C[u.role] || 'var(--text-dim)', padding:'1px 6px', border:`1px solid ${ROLE_C[u.role]}44`, borderRadius:3 }}>
                      {u.role?.replace('_',' ').toUpperCase()}
                    </span>
                    <button onClick={() => toggleUser(u.id, u.is_active)} style={{
                      padding:'2px 8px', borderRadius:4, cursor:'pointer', fontFamily:'var(--font-mono)', fontSize:8,
                      background: u.is_active ? 'rgba(0,255,136,0.08)' : 'rgba(255,51,85,0.08)',
                      border: `1px solid ${u.is_active ? 'rgba(0,255,136,0.3)' : 'rgba(255,51,85,0.3)'}`,
                      color: u.is_active ? 'var(--green)' : 'var(--red)',
                    }}>{u.is_active ? 'ACTIVE' : 'DISABLED'}</button>
                  </div>
                ))}
              </div>
              {/* Add user */}
              <div style={{ borderTop:'1px solid var(--cyan-border)', paddingTop:14 }}>
                <div style={{ fontFamily:'var(--font-mono)', fontSize:9, color:'var(--cyan)', letterSpacing:3, marginBottom:10 }}>ADD USER</div>
                <div style={{ display:'flex', flexDirection:'column', gap:8 }}>
                  {[['name','Full Name'],['email','Email'],['password','Password']].map(([k,ph]) => (
                    <input key={k} value={(newUser as any)[k]} onChange={e => setNewUser(p => ({...p, [k]: e.target.value}))}
                      type={k === 'password' ? 'password' : 'text'} placeholder={ph}
                      style={{ width:'100%', padding:'7px 10px', background:'var(--bg-void)', border:'1px solid var(--cyan-border)', borderRadius:5, color:'var(--text-primary)', fontFamily:'var(--font-mono)', fontSize:10, outline:'none' }} />
                  ))}
                  <div style={{ display:'flex', gap:8 }}>
                    <select value={newUser.role} onChange={e => setNewUser(p => ({...p, role: e.target.value}))}
                      style={{ flex:1, padding:'7px 10px', background:'var(--bg-void)', border:'1px solid var(--cyan-border)', borderRadius:5, color:'var(--text-primary)', fontFamily:'var(--font-mono)', fontSize:10, outline:'none' }}>
                      <option value="viewer">Viewer</option>
                      <option value="network_engineer">Network Engineer</option>
                      <option value="security_analyst">Security Analyst</option>
                      <option value="org_admin">Org Admin</option>
                      <option value="super_admin">Super Admin</option>
                    </select>
                    <CyberBtn small onClick={createUser}>CREATE</CyberBtn>
                  </div>
                </div>
              </div>
            </Panel>

            {/* Audit log */}
            <Panel title="AUDIT LOG">
              <div style={{ display:'flex', flexDirection:'column', gap:3, maxHeight:380, overflowY:'auto' }}>
                {audit.map((a: any, i: number) => (
                  <div key={i} style={{ padding:'6px 10px', background:'rgba(255,255,255,0.01)', borderRadius:4, border:'1px solid rgba(255,255,255,0.03)' }}>
                    <div style={{ display:'flex', justifyContent:'space-between', marginBottom:2 }}>
                      <span style={{ fontFamily:'var(--font-mono)', fontSize:10, color:'var(--cyan)', letterSpacing:1 }}>{a.action}</span>
                      <span style={{ fontFamily:'var(--font-mono)', fontSize:8, color:'var(--text-dim)' }}>{new Date(a.created_at).toLocaleTimeString([], { hour12:false })}</span>
                    </div>
                    <div style={{ fontSize:10, color:'var(--text-secondary)', overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{a.details}</div>
                  </div>
                ))}
                {audit.length === 0 && <div style={{ textAlign:'center', padding:20, fontFamily:'var(--font-mono)', fontSize:11, color:'var(--text-dim)' }}>NO AUDIT EVENTS</div>}
              </div>
            </Panel>
          </div>

          {/* System status */}
          <Panel title="SYSTEM SERVICES STATUS">
            <div style={{ display:'grid', gridTemplateColumns:'repeat(4,1fr)', gap:10 }}>
              {[
                { name:'SNMP Poller', status:'running' },
                { name:'Anomaly Engine', status:'running' },
                { name:'LSTM Detector', status:'running' },
                { name:'Traffic Collector', status:'running' },
                { name:'CVE Scanner', status:'running' },
                { name:'Baseline Monitor', status:'running' },
                { name:'Dark Web Monitor', status:'running' },
                { name:'Report Scheduler', status:'running' },
              ].map(s => (
                <div key={s.name} style={{ display:'flex', alignItems:'center', gap:8, padding:'10px 12px', background:'rgba(0,255,136,0.04)', border:'1px solid rgba(0,255,136,0.15)', borderRadius:6 }}>
                  <div style={{ width:6, height:6, borderRadius:'50%', background:'var(--green)', boxShadow:'0 0 6px var(--green)', animation:'pulse 2s infinite' }}/>
                  <span style={{ fontFamily:'var(--font-mono)', fontSize:10, color:'var(--text-secondary)' }}>{s.name}</span>
                  <style>{`@keyframes pulse{0%,100%{opacity:1}50%{opacity:0.4}}`}</style>
                </div>
              ))}
            </div>
          </Panel>
        </>
      )}
    </div>
  )
}
