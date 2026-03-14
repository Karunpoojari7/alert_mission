import { useState } from 'react'
import { api } from '../api/client'
import { Panel, CyberBtn } from '../components/ui'
import toast from 'react-hot-toast'

const REPORT_TYPES = [
  { id:'pci-dss', label:'PCI-DSS', icon:'💳', desc:'Payment Card Industry Data Security Standard v4.0', color:'var(--amber)' },
  { id:'iso27001', label:'ISO 27001', icon:'🔒', desc:'Information Security Management System', color:'var(--cyan)' },
]

export default function Reports() {
  const [orgName, setOrgName]   = useState('ACME Corporation')
  const [days, setDays]         = useState(30)
  const [generating, setGen]    = useState<string | null>(null)
  const [schedules, setSch]     = useState<any[]>([])
  const [email, setEmail]       = useState('')
  const [schType, setSchType]   = useState('pci-dss')

  const generate = async (type: string) => {
    setGen(type)
    try {
      const r = await api.get(`/api/reports/${type}?org_name=${encodeURIComponent(orgName)}&period_days=${days}`, { responseType: 'blob' })
      const url = URL.createObjectURL(new Blob([r.data], { type: 'application/pdf' }))
      const a = document.createElement('a'); a.href = url; a.download = `netwatch-${type}-${new Date().toISOString().slice(0,10)}.pdf`; a.click()
      URL.revokeObjectURL(url)
      toast.success(`${type.toUpperCase()} report downloaded`)
    } catch { toast.error('Report generation failed') }
    finally { setGen(null) }
  }

  const scheduleReport = async () => {
    if (!email) { toast.error('Enter email address'); return }
    try {
      await api.post('/api/schedules', {
        report_type: schType, org_name: orgName,
        recipients: [email], period_days: days,
        cron_hour: '8', cron_dow: '1',
      })
      toast.success('Weekly report scheduled for Mondays 8am')
      setEmail('')
    } catch { toast.error('Schedule failed') }
  }

  return (
    <div style={{ padding:24, display:'flex', flexDirection:'column', gap:16 }}>
      {/* Report config */}
      <Panel title="REPORT CONFIGURATION">
        <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr 1fr', gap:12 }}>
          <div>
            <label style={{ display:'block', fontFamily:'var(--font-mono)', fontSize:9, color:'var(--cyan)', letterSpacing:3, marginBottom:8 }}>ORGANIZATION NAME</label>
            <input value={orgName} onChange={e => setOrgName(e.target.value)}
              style={{ width:'100%', padding:'9px 12px', background:'var(--bg-void)', border:'1px solid var(--cyan-border)', borderRadius:5, color:'var(--text-primary)', fontFamily:'var(--font-mono)', fontSize:11, outline:'none' }} />
          </div>
          <div>
            <label style={{ display:'block', fontFamily:'var(--font-mono)', fontSize:9, color:'var(--cyan)', letterSpacing:3, marginBottom:8 }}>REPORTING PERIOD</label>
            <select value={days} onChange={e => setDays(Number(e.target.value))}
              style={{ width:'100%', padding:'9px 12px', background:'var(--bg-void)', border:'1px solid var(--cyan-border)', borderRadius:5, color:'var(--text-primary)', fontFamily:'var(--font-mono)', fontSize:11, outline:'none' }}>
              {[7,14,30,60,90].map(d => <option key={d} value={d}>{d} Days</option>)}
            </select>
          </div>
        </div>
      </Panel>

      {/* Report cards */}
      <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:16 }}>
        {REPORT_TYPES.map(r => (
          <div key={r.id} style={{ background:'var(--bg-surface)', border:`1px solid ${r.color}33`, borderRadius:8, overflow:'hidden', position:'relative' }}>
            <div style={{ position:'absolute', top:0, left:0, right:0, height:2, background:`linear-gradient(90deg, transparent, ${r.color}, transparent)` }}/>
            <div style={{ padding:24 }}>
              <div style={{ fontSize:36, marginBottom:12 }}>{r.icon}</div>
              <div style={{ fontFamily:'var(--font-display)', fontSize:18, fontWeight:700, color:r.color, letterSpacing:2, marginBottom:6 }}>{r.label}</div>
              <div style={{ fontSize:12, color:'var(--text-secondary)', marginBottom:20, lineHeight:1.6 }}>{r.desc}</div>
              <div style={{ marginBottom:16 }}>
                {['Device inventory & status', 'Alert history & severity breakdown', 'Anomaly detection summary', 'Vulnerability assessment', 'Compliance control mapping', 'Remediation recommendations'].map(item => (
                  <div key={item} style={{ display:'flex', alignItems:'center', gap:8, marginBottom:6, fontSize:11, color:'var(--text-secondary)' }}>
                    <span style={{ color:r.color, fontSize:10 }}>◆</span> {item}
                  </div>
                ))}
              </div>
              <CyberBtn color={r.color} onClick={() => generate(r.id)} disabled={generating === r.id}>
                {generating === r.id ? 'GENERATING PDF...' : `GENERATE ${r.label} REPORT`}
              </CyberBtn>
            </div>
          </div>
        ))}
      </div>

      {/* Scheduled reports */}
      <Panel title="SCHEDULE AUTOMATED REPORTS">
        <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr 1fr auto', gap:12, alignItems:'flex-end' }}>
          <div>
            <label style={{ display:'block', fontFamily:'var(--font-mono)', fontSize:9, color:'var(--cyan)', letterSpacing:3, marginBottom:8 }}>REPORT TYPE</label>
            <select value={schType} onChange={e => setSchType(e.target.value)}
              style={{ width:'100%', padding:'9px 12px', background:'var(--bg-void)', border:'1px solid var(--cyan-border)', borderRadius:5, color:'var(--text-primary)', fontFamily:'var(--font-mono)', fontSize:11, outline:'none' }}>
              <option value="pci-dss">PCI-DSS</option>
              <option value="iso27001">ISO 27001</option>
            </select>
          </div>
          <div>
            <label style={{ display:'block', fontFamily:'var(--font-mono)', fontSize:9, color:'var(--cyan)', letterSpacing:3, marginBottom:8 }}>RECIPIENT EMAIL</label>
            <input value={email} onChange={e => setEmail(e.target.value)} placeholder="security@company.com"
              style={{ width:'100%', padding:'9px 12px', background:'var(--bg-void)', border:'1px solid var(--cyan-border)', borderRadius:5, color:'var(--text-primary)', fontFamily:'var(--font-mono)', fontSize:11, outline:'none' }} />
          </div>
          <div>
            <label style={{ display:'block', fontFamily:'var(--font-mono)', fontSize:9, color:'var(--cyan)', letterSpacing:3, marginBottom:8 }}>FREQUENCY</label>
            <select style={{ width:'100%', padding:'9px 12px', background:'var(--bg-void)', border:'1px solid var(--cyan-border)', borderRadius:5, color:'var(--text-primary)', fontFamily:'var(--font-mono)', fontSize:11, outline:'none' }}>
              <option>Weekly (Monday 8am)</option>
            </select>
          </div>
          <CyberBtn onClick={scheduleReport}>SCHEDULE</CyberBtn>
        </div>
        <div style={{ marginTop:12, fontFamily:'var(--font-mono)', fontSize:9, color:'var(--text-dim)' }}>
          Reports are emailed as PDF attachments. Configure SMTP settings in .env to enable delivery.
        </div>
      </Panel>
    </div>
  )
}
