import { useState, useRef, useEffect } from 'react'
import { api } from '../api/client'
import { Panel, CyberBtn } from '../components/ui'
import toast from 'react-hot-toast'

interface Message { role: 'user' | 'assistant'; content: string; ts: Date }

const SUGGESTED = [
  'Summarize the current threat landscape on my network',
  'Which devices have the highest risk scores and why?',
  'Explain the latest critical alert in detail',
  'What CVEs should I prioritize patching this week?',
  'Are there any unusual traffic patterns in the last 24 hours?',
  'Generate a security incident report for today',
]

export default function AIAssistant() {
  const [messages, setMessages] = useState<Message[]>([{
    role: 'assistant',
    content: "👾 NetWatch AI Security Analyst online.\n\nI have full context of your network — devices, alerts, traffic anomalies, CVEs, and dark web exposure. Ask me anything about your security posture.\n\nI can help you: investigate incidents, interpret alerts, prioritize vulnerabilities, explain anomalies, or generate compliance reports.",
    ts: new Date(),
  }])
  const [input, setInput]     = useState('')
  const [loading, setLoading] = useState(false)
  const bottomRef             = useRef<HTMLDivElement>(null)

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: 'smooth' }) }, [messages])

  const send = async (text?: string) => {
    const msg = text || input.trim()
    if (!msg || loading) return
    setInput('')
    const userMsg: Message = { role: 'user', content: msg, ts: new Date() }
    setMessages(prev => [...prev, userMsg])
    setLoading(true)

    try {
      const history = messages.slice(-12).map(m => ({ role: m.role, content: m.content }))
      history.push({ role: 'user', content: msg })

      // Fetch live network context to give Claude real data
      const [alerts, devices, traffic] = await Promise.all([
        api.get('/api/alerts?limit=10&resolved=false').then(r => r.data).catch(() => ({})),
        api.get('/api/admin/stats').then(r => r.data).catch(() => ({})),
        api.get('/api/traffic/stats').then(r => r.data).catch(() => ({})),
      ])

      const systemContext = `You are a senior network security analyst AI embedded in NetWatch.AI, an enterprise network monitoring platform.

LIVE NETWORK STATE (as of ${new Date().toISOString()}):
- Total devices: ${devices.total_devices || 'unknown'}
- Online: ${devices.online_devices || 'unknown'} | Offline: ${devices.offline_devices || 'unknown'}
- Active alerts: ${devices.active_alerts || 0} | Critical: ${devices.critical_alerts || 0}
- ML anomalies (24h): ${devices.anomalies_24h || 0}
- Recent critical alerts: ${JSON.stringify(alerts.alerts?.slice(0,3) || [])}
- Traffic stats: ${JSON.stringify(traffic)}

Respond concisely, use technical detail appropriate for security professionals. Format with markdown if helpful. Prioritize actionable insights.`

      const { data } = await api.post('/api/ai/chat', {
        messages: history,
        system: systemContext,
      })

      setMessages(prev => [...prev, { role: 'assistant', content: data.response || data.content, ts: new Date() }])
    } catch (err: any) {
      toast.error('AI API error — check ANTHROPIC_API_KEY in .env')
      setMessages(prev => [...prev, { role: 'assistant', content: '⚠ Connection error. Ensure ANTHROPIC_API_KEY is configured in backend/.env', ts: new Date() }])
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{ padding:24, height:'calc(100vh - 56px)', display:'flex', flexDirection:'column', gap:16 }}>
      {/* Suggested prompts */}
      <div style={{ display:'flex', gap:8, flexWrap:'wrap', flexShrink:0 }}>
        {SUGGESTED.map(s => (
          <button key={s} onClick={() => send(s)} style={{
            padding:'5px 12px', borderRadius:20, cursor:'pointer', border:'1px solid var(--cyan-border)',
            background:'rgba(0,245,255,0.04)', color:'var(--text-secondary)', fontFamily:'var(--font-ui)',
            fontSize:11, transition:'all 0.15s', whiteSpace:'nowrap',
          }}
            onMouseEnter={e => { (e.target as HTMLElement).style.borderColor = 'var(--cyan)'; (e.target as HTMLElement).style.color = 'var(--cyan)' }}
            onMouseLeave={e => { (e.target as HTMLElement).style.borderColor = 'var(--cyan-border)'; (e.target as HTMLElement).style.color = 'var(--text-secondary)' }}>
            {s}
          </button>
        ))}
      </div>

      {/* Messages */}
      <div style={{ flex:1, overflowY:'auto', display:'flex', flexDirection:'column', gap:12, minHeight:0 }}>
        {messages.map((m, i) => (
          <div key={i} style={{ display:'flex', justifyContent: m.role === 'user' ? 'flex-end' : 'flex-start' }}>
            {m.role === 'assistant' && (
              <div style={{ width:28, height:28, borderRadius:'50%', background:'linear-gradient(135deg,var(--cyan),var(--purple))', display:'flex', alignItems:'center', justifyContent:'center', fontSize:12, flexShrink:0, marginRight:10, marginTop:4 }}>◎</div>
            )}
            <div style={{
              maxWidth:'78%', padding:'12px 16px', borderRadius: m.role === 'user' ? '12px 4px 12px 12px' : '4px 12px 12px 12px',
              background: m.role === 'user' ? 'rgba(0,245,255,0.08)' : 'var(--bg-elevated)',
              border: `1px solid ${m.role === 'user' ? 'var(--cyan-border)' : 'rgba(255,255,255,0.06)'}`,
              color: 'var(--text-primary)', lineHeight: 1.65, fontSize: 13,
              whiteSpace: 'pre-wrap', fontFamily: m.role === 'user' ? 'var(--font-ui)' : 'var(--font-ui)',
            }}>
              {m.content}
              <div style={{ fontFamily:'var(--font-mono)', fontSize:8, color:'var(--text-dim)', marginTop:8 }}>
                {m.ts.toLocaleTimeString([], { hour12:false })}
              </div>
            </div>
            {m.role === 'user' && (
              <div style={{ width:28, height:28, borderRadius:'50%', background:'linear-gradient(135deg,var(--purple),var(--magenta))', display:'flex', alignItems:'center', justifyContent:'center', fontSize:10, flexShrink:0, marginLeft:10, marginTop:4 }}>U</div>
            )}
          </div>
        ))}
        {loading && (
          <div style={{ display:'flex', alignItems:'center', gap:10 }}>
            <div style={{ width:28, height:28, borderRadius:'50%', background:'linear-gradient(135deg,var(--cyan),var(--purple))', display:'flex', alignItems:'center', justifyContent:'center', fontSize:12, flexShrink:0 }}>◎</div>
            <div style={{ padding:'12px 16px', background:'var(--bg-elevated)', border:'1px solid rgba(255,255,255,0.06)', borderRadius:'4px 12px 12px 12px' }}>
              <div style={{ display:'flex', gap:4 }}>
                {[0,1,2].map(i => (
                  <div key={i} style={{ width:6, height:6, borderRadius:'50%', background:'var(--cyan)', animation:'bounce 1s ease infinite', animationDelay:`${i*0.15}s` }}/>
                ))}
              </div>
            </div>
          </div>
        )}
        <div ref={bottomRef}/>
      </div>

      {/* Input */}
      <div style={{ display:'flex', gap:10, flexShrink:0 }}>
        <textarea value={input} onChange={e => setInput(e.target.value)}
          onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send() } }}
          placeholder="Ask about your network security... (Enter to send, Shift+Enter for newline)"
          rows={2} style={{
            flex:1, padding:'12px 16px', background:'var(--bg-elevated)', border:'1px solid var(--cyan-border)',
            borderRadius:8, color:'var(--text-primary)', fontFamily:'var(--font-ui)', fontSize:13,
            outline:'none', resize:'none', lineHeight:1.5,
          }}
          onFocus={e => e.target.style.borderColor = 'var(--cyan)'}
          onBlur={e => e.target.style.borderColor = 'var(--cyan-border)'}
        />
        <button onClick={() => send()} disabled={loading || !input.trim()} style={{
          padding:'0 24px', background: loading ? 'rgba(0,245,255,0.05)' : 'linear-gradient(135deg,rgba(0,245,255,0.15),rgba(136,85,255,0.15))',
          border:'1px solid var(--cyan)', borderRadius:8, color: loading ? 'var(--text-dim)' : 'var(--cyan)',
          fontFamily:'var(--font-display)', fontSize:12, cursor: loading ? 'not-allowed' : 'pointer', letterSpacing:2,
        }}>SEND</button>
      </div>
      <style>{`@keyframes bounce { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-5px)} }`}</style>
    </div>
  )
}
