import { useEffect, useState } from 'react'
import { useDevices } from '../stores'
import { api } from '../api/client'
import { SevBadge, Panel, KPICard, CyberBtn, Spinner } from '../components/ui'
import toast from 'react-hot-toast'
import { formatDistanceToNow } from 'date-fns'

const STATUS_COLOR: Record<string,string> = { online:'var(--green)', offline:'var(--red)', warning:'var(--amber)', unknown:'var(--text-dim)' }
const RISK_COLOR:   Record<string,string> = { low:'var(--green)', medium:'var(--amber)', high:'#ff6622', critical:'var(--red)' }

function DeviceModal({ device, onClose }: { device: any; onClose: () => void }) {
  const [snmp, setSnmp] = useState<any>(null)
  useEffect(() => {
    api.get(`/api/snmp/device/${device.id}/latest`).then(r => setSnmp(r.data)).catch(() => {})
  }, [device.id])

  return (
    <div style={{
      position:'fixed', inset:0, background:'rgba(2,4,9,0.85)', zIndex:1000,
      display:'flex', alignItems:'center', justifyContent:'center', backdropFilter:'blur(4px)',
    }} onClick={onClose}>
      <div style={{
        width:560, background:'var(--bg-elevated)', border:'1px solid var(--cyan-border)',
        borderRadius:10, overflow:'hidden', boxShadow:'0 0 60px rgba(0,245,255,0.1)',
      }} onClick={e => e.stopPropagation()}>
        {/* Header */}
        <div style={{
          padding:'16px 20px', background:'linear-gradient(90deg, rgba(0,245,255,0.06), transparent)',
          borderBottom:'1px solid var(--cyan-border)', display:'flex', justifyContent:'space-between', alignItems:'center',
        }}>
          <div>
            <div style={{ fontFamily:'var(--font-display)', fontSize:14, color:'var(--cyan)', letterSpacing:2 }}>{device.name}</div>
            <div style={{ fontFamily:'var(--font-mono)', fontSize:10, color:'var(--text-dim)', marginTop:3 }}>{device.ip_address} · {device.hostname || 'N/A'}</div>
          </div>
          <div style={{ display:'flex', alignItems:'center', gap: 8 }}>
            <div style={{ width:8, height:8, borderRadius:'50%', background: STATUS_COLOR[device.status] || 'var(--text-dim)', boxShadow:`0 0 8px ${STATUS_COLOR[device.status] || 'transparent'}` }}/>
            <span style={{ fontFamily:'var(--font-mono)', fontSize:9, color: STATUS_COLOR[device.status], letterSpacing:2 }}>{device.status?.toUpperCase()}</span>
            <button onClick={onClose} style={{ background:'none', border:'none', color:'var(--text-dim)', fontSize:18, cursor:'pointer', padding:'0 4px' }}>×</button>
          </div>
        </div>
        <div style={{ padding:20, display:'grid', gridTemplateColumns:'1fr 1fr', gap:16 }}>
          {/* Info */}
          <div>
            <div style={{ fontFamily:'var(--font-mono)', fontSize:9, color:'var(--cyan)', letterSpacing:3, marginBottom:12 }}>DEVICE INFO</div>
            {[
              ['Type', device.device_type || 'Unknown'],
              ['OS', device.os || 'Unknown'],
              ['Vendor', device.vendor || 'Unknown'],
              ['MAC', device.mac_address || 'N/A'],
              ['Location', device.location || 'N/A'],
              ['Risk', device.risk_level],
              ['SNMP Managed', device.is_managed ? 'Yes' : 'No'],
              ['First Seen', device.first_seen ? formatDistanceToNow(new Date(device.first_seen), { addSuffix:true }) : 'N/A'],
            ].map(([k,v]) => (
              <div key={k} style={{ display:'flex', justifyContent:'space-between', marginBottom:6, fontSize:11 }}>
                <span style={{ color:'var(--text-dim)', fontFamily:'var(--font-mono)', fontSize:10 }}>{k}</span>
                <span style={{ color: k === 'Risk' ? RISK_COLOR[v as string] || 'var(--text-primary)' : 'var(--text-primary)', fontWeight:600 }}>{v}</span>
              </div>
            ))}
          </div>
          {/* SNMP metrics */}
          <div>
            <div style={{ fontFamily:'var(--font-mono)', fontSize:9, color:'var(--cyan)', letterSpacing:3, marginBottom:12 }}>SNMP METRICS</div>
            {snmp ? [
              ['CPU', `${snmp.cpu_percent?.toFixed(1) || 'N/A'}%`],
              ['Memory', `${snmp.memory_percent?.toFixed(1) || 'N/A'}%`],
              ['Disk', `${snmp.disk_percent?.toFixed(1) || 'N/A'}%`],
              ['Uptime', snmp.uptime_seconds ? `${Math.floor(snmp.uptime_seconds/3600)}h` : 'N/A'],
              ['IF In Errors', snmp.if_in_errors ?? 'N/A'],
              ['IF Out Errors', snmp.if_out_errors ?? 'N/A'],
            ].map(([k,v]) => (
              <div key={k} style={{ display:'flex', justifyContent:'space-between', marginBottom:6, fontSize:11 }}>
                <span style={{ color:'var(--text-dim)', fontFamily:'var(--font-mono)', fontSize:10 }}>{k}</span>
                <span style={{ color:'var(--text-primary)', fontWeight:600 }}>{v}</span>
              </div>
            )) : <div style={{ fontFamily:'var(--font-mono)', fontSize:10, color:'var(--text-dim)' }}>No SNMP data</div>}
          </div>
        </div>
        {/* Open ports */}
        {device.ports_open?.length > 0 && (
          <div style={{ padding:'0 20px 16px' }}>
            <div style={{ fontFamily:'var(--font-mono)', fontSize:9, color:'var(--cyan)', letterSpacing:3, marginBottom:8 }}>OPEN PORTS</div>
            <div style={{ display:'flex', flexWrap:'wrap', gap:6 }}>
              {device.ports_open.map((p: number) => (
                <span key={p} style={{ padding:'2px 8px', background:'rgba(136,85,255,0.1)', border:'1px solid rgba(136,85,255,0.3)', borderRadius:4, fontFamily:'var(--font-mono)', fontSize:10, color:'var(--purple)' }}>{p}</span>
              ))}
            </div>
          </div>
        )}
        <div style={{ padding:'12px 20px', borderTop:'1px solid var(--cyan-border)', display:'flex', gap:8, justifyContent:'flex-end' }}>
          <CyberBtn color="var(--amber)" small onClick={() => { api.post(`/api/devices/${device.id}/scan`).then(() => toast.success('Scan initiated')).catch(() => toast.error('Scan failed')) }}>SCAN PORTS</CyberBtn>
          <CyberBtn color="var(--cyan)" small onClick={onClose}>CLOSE</CyberBtn>
        </div>
      </div>
    </div>
  )
}

export default function Devices() {
  const { devices, loading, load } = useDevices()
  const [selected, setSelected] = useState<any>(null)
  const [search, setSearch] = useState('')
  const [filterStatus, setFilterStatus] = useState('all')
  const [scanning, setScanning] = useState(false)

  useEffect(() => { load(); const id = setInterval(load, 30_000); return () => clearInterval(id) }, [])

  const filtered = devices.filter((d: any) => {
    const matchSearch = !search || d.name?.toLowerCase().includes(search.toLowerCase()) || d.ip_address?.includes(search)
    const matchStatus = filterStatus === 'all' || d.status === filterStatus
    return matchSearch && matchStatus
  })

  const counts = devices.reduce((acc: any, d: any) => { acc[d.status] = (acc[d.status] || 0) + 1; return acc }, {} as any)

  const handleDiscover = async () => {
    setScanning(true)
    try { await api.post('/api/devices/discover'); toast.success('Discovery started — check back in 30s'); setTimeout(load, 30_000) }
    catch { toast.error('Discovery failed') }
    finally { setScanning(false) }
  }

  return (
    <div style={{ padding:24 }}>
      {selected && <DeviceModal device={selected} onClose={() => setSelected(null)} />}

      <div style={{ display:'grid', gridTemplateColumns:'repeat(4,1fr)', gap:12, marginBottom:20 }}>
        <KPICard label="TOTAL"    value={devices.length}         color="var(--cyan)"   />
        <KPICard label="ONLINE"   value={counts.online  || 0}   color="var(--green)"  />
        <KPICard label="OFFLINE"  value={counts.offline || 0}   color="var(--red)"    />
        <KPICard label="WARNING"  value={counts.warning || 0}   color="var(--amber)"  />
      </div>

      <Panel title="DEVICE INVENTORY" action={
        <div style={{ display:'flex', gap:8 }}>
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search IP / name..."
            style={{ padding:'5px 10px', background:'var(--bg-deep)', border:'1px solid var(--cyan-border)', borderRadius:5, color:'var(--text-primary)', fontFamily:'var(--font-mono)', fontSize:10, outline:'none', width:180 }} />
          {['all','online','offline','warning'].map(s => (
            <button key={s} onClick={() => setFilterStatus(s)} style={{
              padding:'4px 10px', cursor:'pointer', fontFamily:'var(--font-mono)', fontSize:9, borderRadius:4,
              background: filterStatus === s ? 'rgba(0,245,255,0.1)' : 'transparent',
              border: `1px solid ${filterStatus === s ? 'var(--cyan)' : 'var(--cyan-border)'}`,
              color: filterStatus === s ? 'var(--cyan)' : 'var(--text-dim)',
            }}>{s.toUpperCase()}</button>
          ))}
          <CyberBtn onClick={handleDiscover} disabled={scanning} small>{scanning ? 'SCANNING...' : '+ DISCOVER'}</CyberBtn>
        </div>
      }>
        {loading && devices.length === 0 ? <Spinner /> : (
          <div style={{ overflowX:'auto' }}>
            <table style={{ width:'100%', borderCollapse:'separate', borderSpacing:'0 3px' }}>
              <thead>
                <tr>
                  {['STATUS','NAME','IP ADDRESS','TYPE','OS','RISK','PORTS','LAST SEEN'].map(h => (
                    <th key={h} style={{ textAlign:'left', padding:'6px 10px', fontFamily:'var(--font-mono)', fontSize:9, color:'var(--text-dim)', letterSpacing:2, fontWeight:400 }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.map((d: any) => (
                  <tr key={d.id} onClick={() => setSelected(d)} style={{ cursor:'pointer' }}
                    onMouseEnter={e => (e.currentTarget.style.background = 'rgba(0,245,255,0.03)')}
                    onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}>
                    <td style={{ padding:'8px 10px' }}>
                      <div style={{ display:'flex', alignItems:'center', gap:6 }}>
                        <div style={{ width:7, height:7, borderRadius:'50%', background: STATUS_COLOR[d.status] || 'var(--text-dim)', boxShadow:`0 0 6px ${STATUS_COLOR[d.status] || 'transparent'}` }}/>
                        <span style={{ fontFamily:'var(--font-mono)', fontSize:9, color: STATUS_COLOR[d.status], letterSpacing:1 }}>{d.status?.toUpperCase()}</span>
                      </div>
                    </td>
                    <td style={{ padding:'8px 10px', fontSize:12, fontWeight:600, color:'var(--text-primary)' }}>{d.name}</td>
                    <td style={{ padding:'8px 10px', fontFamily:'var(--font-mono)', fontSize:11, color:'var(--cyan)' }}>{d.ip_address}</td>
                    <td style={{ padding:'8px 10px', fontSize:11, color:'var(--text-secondary)' }}>{d.device_type || '—'}</td>
                    <td style={{ padding:'8px 10px', fontSize:11, color:'var(--text-dim)' }}>{d.os || '—'}</td>
                    <td style={{ padding:'8px 10px' }}>
                      <span style={{ color: RISK_COLOR[d.risk_level] || 'var(--text-dim)', fontFamily:'var(--font-mono)', fontSize:10, fontWeight:700 }}>
                        {d.risk_level?.toUpperCase() || '—'}
                      </span>
                    </td>
                    <td style={{ padding:'8px 10px', fontFamily:'var(--font-mono)', fontSize:10, color:'var(--purple)' }}>
                      {d.ports_open?.slice(0,4).join(', ')}{d.ports_open?.length > 4 ? '…' : ''}
                    </td>
                    <td style={{ padding:'8px 10px', fontFamily:'var(--font-mono)', fontSize:9, color:'var(--text-dim)' }}>
                      {d.last_seen ? formatDistanceToNow(new Date(d.last_seen), { addSuffix:true }) : '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {filtered.length === 0 && (
              <div style={{ textAlign:'center', padding:40, fontFamily:'var(--font-mono)', fontSize:11, color:'var(--text-dim)' }}>
                NO DEVICES MATCH FILTER
              </div>
            )}
          </div>
        )}
      </Panel>
    </div>
  )
}
