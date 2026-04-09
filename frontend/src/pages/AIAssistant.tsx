import { useState, useRef, useEffect } from 'react'
import { Panel, CyberBtn, Spinner } from '../components/ui'

const RESPONSES: Record<string, string> = {
  'default': "I've analyzed your query. If you've received a suspicious message, avoid clicking any links. Would you like me to scan a screenshot for a detailed analysis?",
  'bank': "Bank fraud is serious. Official banks NEVER ask for your CVV or OTP via SMS. Please go to the 'Scan Detection' tab and upload the message text.",
  'job': "Job scams often promise high pay for simple work. If they ask for a 'security deposit', it is 100% a scam. I can help you generate a report in the 'Reports' section.",
  'report': "To file a report, head over to the 'Reports' page. I've already shared the official Cyber Cell links there for your region.",
  'hello': "Hello! I'm your Alerta Security Assistant. How can I protect you today?",
}

export default function AIAssistant() {
  const [msgs, setMsgs] = useState([
    { role: 'ai', text: "Hello! I'm your Alerta Assistant. I can help you identify scams, explain security protocols, or help you file a complaint. How can I protect you today?" }
  ])
  const [input, setInput] = useState('')
  const [isTyping, setIsTyping] = useState(false)
  const endRef = useRef<HTMLDivElement>(null)

  useEffect(() => { endRef.current?.scrollIntoView({ behavior: 'smooth' }) }, [msgs, isTyping])

  const send = (override?: string) => {
    const text = override || input
    if (!text.trim()) return
    
    if (!override) setMsgs(prev => [...prev, { role: 'user', text }])
    setInput('')
    setIsTyping(true)

    // Simulate AI Intelligence
    setTimeout(() => {
      setIsTyping(false)
      const lowCase = text.toLowerCase()
      let reply = RESPONSES['default']
      if (lowCase.includes('bank') || lowCase.includes('money') || lowCase.includes('kyc')) reply = RESPONSES['bank']
      else if (lowCase.includes('job') || lowCase.includes('hiring') || lowCase.includes('salary')) reply = RESPONSES['job']
      else if (lowCase.includes('report') || lowCase.includes('file') || lowCase.includes('police')) reply = RESPONSES['report']
      else if (lowCase.includes('hi') || lowCase.includes('hello')) reply = RESPONSES['hello']

      setMsgs(prev => [...prev, { role: 'ai', text: reply }])
    }, 1200)
  }

  return (
    <div style={{ padding: 32, height: 'calc(100vh - 90px)', display: 'flex', flexDirection: 'column', animation: 'float-up 0.4s ease-out' }}>
      <Panel title="ALERTA AI SECURITY ASSISTANT" style={{ flex: 1, display: 'flex', flexDirection: 'column', padding: 0 }}>
        {/* Chat Area */}
        <div style={{ flex: 1, overflowY: 'auto', padding: 32, display: 'flex', flexDirection: 'column', gap: 24, background: 'rgba(0,0,0,0.2)' }}>
          {msgs.map((m, i) => (
            <div key={i} style={{
              alignSelf: m.role === 'ai' ? 'flex-start' : 'flex-end',
              maxWidth: '75%',
              display: 'flex', flexDirection: 'column',
              gap: 8,
              alignItems: m.role === 'ai' ? 'flex-start' : 'flex-end',
              animation: 'float-up 0.3s ease'
            }}>
              <div style={{ fontSize: 10, fontWeight: 900, color: 'var(--text-muted)', letterSpacing: 1.5 }}>{m.role.toUpperCase()}</div>
              <div style={{
                padding: '16px 24px',
                borderRadius: m.role === 'ai' ? '24px 24px 24px 6px' : '24px 24px 6px 24px',
                background: m.role === 'ai' ? 'var(--bg-base)' : 'var(--gradient-main)',
                color: m.role === 'ai' ? 'var(--text-primary)' : '#000',
                border: m.role === 'ai' ? '1px solid var(--border-lite)' : 'none',
                lineHeight: 1.5,
                fontSize: 15,
                fontWeight: m.role === 'user' ? 700 : 500,
                boxShadow: m.role === 'user' ? '0 8px 16px rgba(153, 242, 209, 0.15)' : 'none',
                whiteSpace: 'pre-wrap'
              }}>
                {m.text}
              </div>
            </div>
          ))}
          {isTyping && (
            <div style={{ alignSelf: 'flex-start', display: 'flex', gap: 6, padding: '16px 24px', background: 'var(--bg-base)', borderRadius: 24, border: '1px solid var(--border-lite)' }}>
              {[0,1,2].map(i => <div key={i} style={{ width: 6, height: 6, borderRadius: '50%', background: 'var(--alerta-mint)', animation: `bounce 1s infinite ${i*0.2}s` }} />)}
            </div>
          )}
          <div ref={endRef} />
        </div>

        {/* Functional Input Area */}
        <div style={{ padding: '24px 32px', borderTop: '1px solid var(--border-lite)', background: 'var(--bg-surface)' }}>
          <div style={{ display: 'flex', gap: 16 }}>
            <input 
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && send()}
              placeholder="Ask about bank scams, job fraud, or how to file a report..."
              style={{
                flex: 1, padding: '18px 28px', borderRadius: '18px', background: 'var(--bg-base)',
                border: '1px solid var(--border-lite)', color: '#fff', fontSize: 15, outline: 'none',
                boxShadow: 'inset 0 4px 12px rgba(0,0,0,0.5)', transition: '0.2s'
              }}
              onFocus={e => e.currentTarget.style.borderColor = 'var(--border-main)'}
              onBlur={e => e.currentTarget.style.borderColor = 'var(--border-lite)'}
            />
            <button onClick={() => send()} style={{
              width: 56, height: 56, borderRadius: '18px', background: 'var(--gradient-main)',
              border: 'none', cursor: 'pointer', fontSize: 24, display: 'flex', alignItems: 'center', justifyContent: 'center',
              boxShadow: '0 4px 15px rgba(153, 242, 209, 0.3)', transition: '0.2s'
            }} onMouseEnter={e => e.currentTarget.style.transform = 'scale(1.05)'} onMouseLeave={e => e.currentTarget.style.transform = 'scale(1)'}>
              ↗️
            </button>
          </div>
          <div style={{ display: 'flex', gap: 12, marginTop: 20 }}>
            {[
              { t: 'Report a Scam', q: 'How do I file a scam report?' },
              { t: 'Check Bank Fraud', q: 'I got a weird SMS from my bank.' },
              { t: 'Verify Hiring', q: 'Is this job offer on WhatsApp real?' }
            ].map(tag => (
              <button key={tag.t} onClick={() => { setMsgs(prev => [...prev, { role: 'user', text: tag.q }]); send(tag.q); }}
              style={{
                padding: '8px 20px', borderRadius: 100, border: '1px solid var(--border-lite)',
                background: 'rgba(255,255,255,0.03)', color: 'var(--text-secondary)', fontSize: 12, fontWeight: 700, cursor: 'pointer',
                transition: '0.2s'
              }}
              onMouseEnter={e => { e.currentTarget.style.borderColor = 'var(--border-main)'; e.currentTarget.style.color = '#fff'; }}
              onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--border-lite)'; e.currentTarget.style.color = 'var(--text-secondary)'; }}
              >{tag.t}</button>
            ))}
          </div>
        </div>
      </Panel>
      <style>{`
        @keyframes bounce { 0%,100% { transform: translateY(0) } 50% { transform: translateY(-6px) } }
        @keyframes float-up { from { opacity: 0; transform: translateY(20px); } to { opacity: 1; transform: translateY(0); } }
      `}</style>
    </div>
  )
}
