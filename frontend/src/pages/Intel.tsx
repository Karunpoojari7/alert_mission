import { useEffect, useState } from 'react'
import { api } from '../api/client'
import { Panel, KPICard, CyberBtn, SevBadge, Spinner } from '../components/ui'
import toast from 'react-hot-toast'

// ── CVE Vulnerability Panel ────────────────────────────────────────────────────
function VulnPanel() {
  const [data, setData] = useState<any>(null)
  const [deviceId, setDeviceId] = useState<string>('')
  const [scanning, setScanning] = useState(false)
  const [loading, setLoading] = useState(false)

  const load = async () => {
    setLoading(true)
    try { const r = await api.get('/api/vulns/summary'); setData(r.data) }
    catch { /* API may not have data yet */ }
    finally { setLoading(false) }
  }

  useEffect(() => { load() }, [])

  const scanAll = async () => {
    setScanning(true)
    try { await api.post('/api/vulns/scan-all'); toast.success('Vulnerability scan started'); setTimeout(load, 5000) }
    catch { toast.error('Scan failed') }
    finally { setScanning(false) }
  }

  const CVSS_COLOR = (score: number) => score >= 9 ? 'var(--red)' : score >= 7 ? '#ff6622' : score >= 4 ? 'var(--amber)' : 'var(--green)'

  return (
    <Panel title="CVE VULNERABILITY SCANNER" action={<CyberBtn small color="var(--amber)" onClick={scanAll} disabled={scanning}>{scanning ? 'SCANNING...' : 'SCAN ALL'}</CyberBtn>}>
      {loading ? <Spinner /> : !data ? (
        <div style={{ textAlign:'center', padding:30, fontFamily:'var(--font-mono)', fontSize:11, color:'var(--text-dim)' }}>
          <div style={{ marginBottom:12 }}>NVD API not configured or no data yet.</div>
          <CyberBtn small onClick={scanAll} disabled={scanning}>{scanning ? 'SCANNING...' : 'RUN FIRST SCAN'}</CyberBtn>
        </div>
      ) : (
        <>
          <div style={{ display:'grid', gridTemplateColumns:'repeat(4,1fr)', gap:8, marginBottom:16 }}>
            {[
              { label:'CRITICAL CVEs', value: data.by_severity?.critical || 0, color:'var(--red)' },
              { label:'HIGH CVEs',     value: data.by_severity?.high     || 0, color:'#ff6622' },
              { label:'MEDIUM CVEs',   value: data.by_severity?.medium   || 0, color:'var(--amber)' },
              { label:'TOTAL',         value: data.total || 0,                  color:'var(--text-secondary)' },
            ].map(k => (
              <div key={k.label} style={{ background:'var(--bg-elevated)', border:`1px solid ${k.color}22`, borderRadius:6, padding:'12px 14px' }}>
                <div style={{ fontFamily:'var(--font-mono)', fontSize:8, color:'var(--text-dim)', letterSpacing:2, marginBottom:6 }}>{k.label}</div>
                <div style={{ fontFamily:'var(--font-display)', fontSize:24, color:k.color, fontWeight:900 }}>{k.value}</div>
              </div>
            ))}
          </div>
          <div style={{ display:'flex', flexDirection:'column', gap:4, maxHeight:300, overflowY:'auto' }}>
            {(data.recent_vulns || []).map((v: any) => (
              <div key={v.cve_id} style={{ display:'flex', alignItems:'center', gap:10, padding:'8px 10px', background:'rgba(255,255,255,0.02)', borderRadius:5, border:'1px solid rgba(255,255,255,0.04)' }}>
                <span style={{ fontFamily:'var(--font-mono)', fontSize:9, color:'var(--cyan)', minWidth:120 }}>{v.cve_id}</span>
                <div style={{ flex:1, minWidth:0 }}>
                  <div style={{ fontSize:11, color:'var(--text-primary)', overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{v.description?.slice(0,80)}...</div>
                  <div style={{ fontFamily:'var(--font-mono)', fontSize:9, color:'var(--text-dim)', marginTop:2 }}>Device: {v.device_name || 'Unknown'}</div>
                </div>
                <div style={{ fontFamily:'var(--font-display)', fontSize:16, color: CVSS_COLOR(v.cvss_score || 0), fontWeight:700, minWidth:40, textAlign:'right' }}>
                  {v.cvss_score?.toFixed(1) || 'N/A'}
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </Panel>
  )
}

// ── Traffic Baseline Panel ─────────────────────────────────────────────────────
function BaselinePanel() {
  const [data, setData] = useState<any[]>([])
  const [devs, setDevs] = useState<any[]>([])
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    setLoading(true)
    Promise.all([api.get('/api/baselines'), api.get('/api/devices?limit=50')])
      .then(([b, d]) => { setData(b.data.baselines || []); setDevs(d.data.devices || []) })
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  const buildBaseline = async (deviceId: number) => {
    try { await api.post(`/api/baselines/${deviceId}/build`); toast.success('Baseline build queued') }
    catch { toast.error('Failed') }
  }

  const DEV_MAP = Object.fromEntries(devs.map((d: any) => [d.id, d.name]))

  return (
    <Panel title="TRAFFIC BASELINE ANOMALIES">
      {loading ? <Spinner /> : (
        <>
          {data.length === 0 && (
            <div style={{ textAlign:'center', padding:24, fontFamily:'var(--font-mono)', fontSize:11, color:'var(--text-dim)' }}>
              No baselines built yet. Baselines build automatically after 7 days of data.
            </div>
          )}
          <div style={{ display:'flex', flexDirection:'column', gap:4 }}>
            {data.map((b: any) => (
              <div key={b.device_id} style={{ display:'flex', alignItems:'center', gap:12, padding:'10px 12px', background:'rgba(255,255,255,0.02)', borderRadius:5, border:'1px solid rgba(255,255,255,0.04)' }}>
                <div style={{ flex:1 }}>
                  <div style={{ fontSize:12, fontWeight:600, color:'var(--text-primary)', marginBottom:4 }}>
                    {DEV_MAP[b.device_id] || `Device #${b.device_id}`}
                  </div>
                  <div style={{ display:'flex', gap:12 }}>
                    {['inbound_mbps','outbound_mbps','packets','errors'].map(m => (
                      <div key={m} style={{ fontFamily:'var(--font-mono)', fontSize:9, color:'var(--text-dim)' }}>
                        {m.replace('_',' ')}: <span style={{ color: b[m]?.z_score > 3 ? 'var(--red)' : b[m]?.z_score > 1.5 ? 'var(--amber)' : 'var(--green)' }}>
                          {b[m]?.current?.toFixed(1) || 0} ({b[m]?.z_score > 0 ? '+' : ''}{b[m]?.z_score?.toFixed(1) || 0}σ)
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
                <CyberBtn small color="var(--cyan)" onClick={() => buildBaseline(b.device_id)}>REBUILD</CyberBtn>
              </div>
            ))}
          </div>
        </>
      )}
    </Panel>
  )
}

// ── Dark Web Monitor Panel ─────────────────────────────────────────────────────
function DarkWebPanel() {
  const [status, setStatus] = useState<any>(null)
  const [report, setReport] = useState<any>(null)
  const [scanning, setScanning] = useState(false)
  const [loading, setLoading] = useState(false)
  const [password, setPassword] = useState('')
  const [pwResult, setPwResult] = useState<any>(null)

  useEffect(() => {
    setLoading(true)
    Promise.all([
      api.get('/api/darkweb/status').catch(() => null),
      api.get('/api/darkweb/report').catch(() => null),
    ]).then(([s, r]) => {
      if (s) setStatus(s.data)
      if (r) setReport(r.data)
    }).finally(() => setLoading(false))
  }, [])

  const scan = async () => {
    setScanning(true)
    try { await api.post('/api/darkweb/scan'); toast.success('Dark web scan started'); setTimeout(() => api.get('/api/darkweb/report').then(r => setReport(r.data)).catch(() => {}), 10000) }
    catch { toast.error('Scan failed') }
    finally { setScanning(false) }
  }

  const checkPassword = async () => {
    if (!password) return
    try {
      const r = await api.post('/api/darkweb/check-password', { password })
      setPwResult(r.data)
    } catch { toast.error('Password check failed') }
  }

  const RISK_C = { low:'var(--green)', medium:'var(--amber)', high:'#ff6622', critical:'var(--red)' } as any

  return (
    <Panel title="DARK WEB MONITOR" action={<CyberBtn small color="var(--purple)" onClick={scan} disabled={scanning}>{scanning ? 'SCANNING...' : 'RUN SCAN'}</CyberBtn>}>
      {loading ? <Spinner /> : (
        <>
          {status && (
            <div style={{ display:'grid', gridTemplateColumns:'repeat(3,1fr)', gap:8, marginBottom:16 }}>
              {[
                { label:'OVERALL RISK', value: status.risk_level?.toUpperCase() || 'UNKNOWN', color: RISK_C[status.risk_level] || 'var(--text-dim)' },
                { label:'BREACHED EMAILS', value: status.breached_emails || 0, color:'var(--red)' },
                { label:'EXPOSED IPs (SHODAN)', value: status.exposed_ips || 0, color:'var(--amber)' },
              ].map(k => (
                <div key={k.label} style={{ background:'var(--bg-elevated)', border:`1px solid ${k.color}22`, borderRadius:6, padding:'12px 14px', textAlign:'center' }}>
                  <div style={{ fontFamily:'var(--font-mono)', fontSize:8, color:'var(--text-dim)', letterSpacing:2, marginBottom:6 }}>{k.label}</div>
                  <div style={{ fontFamily:'var(--font-display)', fontSize:20, color:k.color, fontWeight:900 }}>{k.value}</div>
                </div>
              ))}
            </div>
          )}

          {report?.breaches?.length > 0 && (
            <div style={{ marginBottom:16 }}>
              <div style={{ fontFamily:'var(--font-mono)', fontSize:9, color:'var(--purple)', letterSpacing:3, marginBottom:8 }}>DETECTED BREACHES</div>
              <div style={{ display:'flex', flexDirection:'column', gap:4 }}>
                {report.breaches.slice(0,5).map((b: any, i: number) => (
                  <div key={i} style={{ display:'flex', alignItems:'center', gap:10, padding:'8px 10px', background:'rgba(136,85,255,0.06)', border:'1px solid rgba(136,85,255,0.2)', borderRadius:5 }}>
                    <span style={{ fontSize:16 }}>⚠️</span>
                    <div style={{ flex:1 }}>
                      <div style={{ fontSize:11, fontWeight:600, color:'var(--text-primary)' }}>{b.name || b.breach_name}</div>
                      <div style={{ fontFamily:'var(--font-mono)', fontSize:9, color:'var(--text-dim)', marginTop:2 }}>{b.email} · {b.breach_date || 'Date unknown'}</div>
                    </div>
                    <span style={{ fontFamily:'var(--font-mono)', fontSize:9, color:'var(--purple)' }}>{b.pwn_count ? `${b.pwn_count.toLocaleString()} records` : ''}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {!status && (
            <div style={{ textAlign:'center', padding:20, fontFamily:'var(--font-mono)', fontSize:11, color:'var(--text-dim)', marginBottom:16 }}>
              Configure HIBP_API_KEY and SHODAN_API_KEY in .env to enable dark web monitoring.
            </div>
          )}

          {/* Password checker */}
          <div style={{ background:'var(--bg-elevated)', border:'1px solid var(--cyan-border)', borderRadius:6, padding:14 }}>
            <div style={{ fontFamily:'var(--font-mono)', fontSize:9, color:'var(--cyan)', letterSpacing:3, marginBottom:10 }}>BREACH PASSWORD CHECKER (k-anonymity)</div>
            <div style={{ display:'flex', gap:8 }}>
              <input value={password} onChange={e => setPassword(e.target.value)} type="password" placeholder="Enter password to check..."
                style={{ flex:1, padding:'8px 12px', background:'var(--bg-void)', border:'1px solid var(--cyan-border)', borderRadius:5, color:'var(--text-primary)', fontFamily:'var(--font-mono)', fontSize:11, outline:'none' }} />
              <CyberBtn small onClick={checkPassword}>CHECK</CyberBtn>
            </div>
            {pwResult && (
              <div style={{ marginTop:10, fontFamily:'var(--font-mono)', fontSize:11, color: pwResult.is_pwned ? 'var(--red)' : 'var(--green)' }}>
                {pwResult.is_pwned ? `⚠ COMPROMISED — found in ${pwResult.count.toLocaleString()} breaches` : '✓ NOT FOUND IN KNOWN BREACHES'}
              </div>
            )}
          </div>
        </>
      )}
    </Panel>
  )
}

// ── Threat Intel Panel ─────────────────────────────────────────────────────────
function ThreatIntelPanel() {
  const [ip, setIp] = useState('')
  const [result, setResult] = useState<any>(null)
  const [loading, setLoading] = useState(false)

  const lookup = async () => {
    if (!ip) return
    setLoading(true)
    try { const r = await api.get(`/api/threat-intel/${ip}`); setResult(r.data) }
    catch { toast.error('Lookup failed — check AbuseIPDB / VirusTotal API keys') }
    finally { setLoading(false) }
  }

  return (
    <Panel title="THREAT INTELLIGENCE · IP LOOKUP">
      <div style={{ display:'flex', gap:8, marginBottom:16 }}>
        <input value={ip} onChange={e => setIp(e.target.value)} placeholder="Enter IP address e.g. 8.8.8.8"
          onKeyDown={e => e.key === 'Enter' && lookup()}
          style={{ flex:1, padding:'9px 12px', background:'var(--bg-void)', border:'1px solid var(--cyan-border)', borderRadius:5, color:'var(--text-primary)', fontFamily:'var(--font-mono)', fontSize:12, outline:'none' }} />
        <CyberBtn onClick={lookup} disabled={loading}>{loading ? 'LOOKING UP...' : 'LOOKUP'}</CyberBtn>
      </div>
      {result && (
        <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:12 }}>
          {/* AbuseIPDB */}
          {result.abuseipdb && (
            <div style={{ background:'var(--bg-elevated)', border:'1px solid var(--cyan-border)', borderRadius:6, padding:14 }}>
              <div style={{ fontFamily:'var(--font-mono)', fontSize:9, color:'var(--cyan)', letterSpacing:3, marginBottom:12 }}>ABUSEIPDB</div>
              {[
                ['Confidence', `${result.abuseipdb.abuseConfidenceScore}%`],
                ['Total Reports', result.abuseipdb.totalReports],
                ['Country', result.abuseipdb.countryCode],
                ['ISP', result.abuseipdb.isp?.slice(0,30)],
                ['Domain', result.abuseipdb.domain || 'N/A'],
                ['Is Whitelisted', result.abuseipdb.isWhitelisted ? 'Yes' : 'No'],
              ].map(([k,v]) => (
                <div key={k as string} style={{ display:'flex', justifyContent:'space-between', marginBottom:5 }}>
                  <span style={{ fontFamily:'var(--font-mono)', fontSize:10, color:'var(--text-dim)' }}>{k}</span>
                  <span style={{ fontSize:11, fontWeight:600, color: k === 'Confidence' && parseInt(v as string) > 80 ? 'var(--red)' : 'var(--text-primary)' }}>{v}</span>
                </div>
              ))}
            </div>
          )}
          {/* VirusTotal */}
          {result.virustotal && (
            <div style={{ background:'var(--bg-elevated)', border:'1px solid var(--cyan-border)', borderRadius:6, padding:14 }}>
              <div style={{ fontFamily:'var(--font-mono)', fontSize:9, color:'var(--cyan)', letterSpacing:3, marginBottom:12 }}>VIRUSTOTAL</div>
              {[
                ['Malicious', result.virustotal.malicious],
                ['Suspicious', result.virustotal.suspicious],
                ['Harmless', result.virustotal.harmless],
                ['Undetected', result.virustotal.undetected],
                ['Country', result.virustotal.country || 'N/A'],
              ].map(([k,v]) => (
                <div key={k as string} style={{ display:'flex', justifyContent:'space-between', marginBottom:5 }}>
                  <span style={{ fontFamily:'var(--font-mono)', fontSize:10, color:'var(--text-dim)' }}>{k}</span>
                  <span style={{ fontSize:11, fontWeight:600, color: k === 'Malicious' && (v as number) > 0 ? 'var(--red)' : 'var(--text-primary)' }}>{v}</span>
                </div>
              ))}
            </div>
          )}
          {!result.abuseipdb && !result.virustotal && (
            <div style={{ gridColumn:'span 2', textAlign:'center', fontFamily:'var(--font-mono)', fontSize:11, color:'var(--text-dim)', padding:20 }}>
              Configure ABUSEIPDB_API_KEY and VIRUSTOTAL_API_KEY in .env for full threat intel.
            </div>
          )}
        </div>
      )}
    </Panel>
  )
}

// ── Main Intel Page ────────────────────────────────────────────────────────────
export default function Intel() {
  return (
    <div style={{ padding:24, display:'flex', flexDirection:'column', gap:16 }}>
      <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:16 }}>
        <VulnPanel />
        <DarkWebPanel />
      </div>
      <BaselinePanel />
      <ThreatIntelPanel />
    </div>
  )
}
