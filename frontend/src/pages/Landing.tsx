import { useNavigate } from 'react-router-dom'
import { CyberBtn } from '../components/ui'

export default function Landing() {
  const navigate = useNavigate()

  const FEATURES = [
    { title: 'AI Scam Detection', desc: 'Real-time analysis of messages, links, and screenshots using advanced NLP and Vision models.', icon: '🛡️' },
    { title: 'AI Safety Assistant', desc: 'Your personal cybersecurity expert, always ready to explain threats and guide you to safety.', icon: '🤖' },
    { title: 'Complaint Suite', desc: 'Generate professional cyber-cell reports in seconds with our automated filing assistant.', icon: '📝' },
    { title: 'Awareness Feed', desc: 'Stay updated with the latest scam trends and alerts from the global Alerta community.', icon: '📡' },
  ]

  const STEPS = [
    { n: '01', title: 'Upload', desc: 'Paste a link, text, or drop a screenshot of the suspicious message.' },
    { n: '02', title: 'Analyze', desc: 'Our AI engine deciphers hidden patterns and verifies malicious intent.' },
    { n: '03', title: 'Action', desc: 'Get clear safety steps or generate a report for law enforcement.' },
  ]

  return (
    <div style={{ background: 'var(--bg-root)', color: 'var(--text-primary)', minHeight: '100vh', overflowX: 'hidden' }}>
      {/* Navbar */}
      <nav style={{ 
        display: 'flex', justifyContent: 'space-between', alignItems: 'center', 
        padding: '24px 8%', position: 'sticky', top: 0, zIndex: 100,
        background: 'rgba(0,0,0,0.8)', backdropFilter: 'blur(20px)'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div style={{ 
            width: 35, height: 35, borderRadius: 8, background: 'var(--gradient-main)',
            display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 900, color: '#000'
          }}>A</div>
          <span style={{ fontFamily: 'var(--font-display)', fontSize: 22, fontWeight: 700, letterSpacing: 2 }}>ALERTA</span>
        </div>
        <div style={{ display: 'flex', gap: 40, alignItems: 'center' }}>
          {['Features', 'Intelligence', 'Safe Shield', 'Community'].map(item => (
            <a key={item} href="#" style={{ color: 'var(--text-secondary)', textDecoration: 'none', fontSize: 14, fontWeight: 600 }}>{item}</a>
          ))}
          <CyberBtn small onClick={() => navigate('/login')}>LAUNCH OS</CyberBtn>
        </div>
      </nav>

      {/* Hero Section */}
      <section style={{ 
        display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', 
        padding: '120px 8% 80px', position: 'relative' 
      }}>
        {/* Glow background */}
        <div style={{ 
          position: 'absolute', top: '10%', left: '50%', transform: 'translateX(-50%)', 
          width: '60%', height: '40%', background: 'radial-gradient(circle, rgba(153, 242, 209, 0.08) 0%, transparent 60%)',
          zIndex: 0, pointerEvents: 'none'
        }}/>

        <div style={{ 
          padding: '8px 20px', borderRadius: 100, background: 'rgba(153, 242, 209, 0.05)', 
          border: '1px solid var(--border-main)', color: 'var(--alerta-mint)', fontSize: 12, fontWeight: 700,
          letterSpacing: 2, marginBottom: 32, zIndex: 1 
        }}>AI-POWERED CYBER DEFENSE</div>

        <h1 style={{ 
          fontFamily: 'var(--font-display)', fontSize: '72px', fontWeight: 900, 
          lineHeight: 1.1, marginBottom: 24, zIndex: 1, maxWidth: 900
        }}>
          Detect. Prevent. <span style={{ color: 'var(--alerta-mint)' }}>Protect.</span>
        </h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: 20, maxWidth: 650, lineHeight: 1.6, marginBottom: 48, zIndex: 1 }}>
          The world's most advanced AI security layer for individuals. Scanning scams, securing identities, and guiding millions to a safer digital future.
        </p>
        <div style={{ display: 'flex', gap: 20, zIndex: 1 }}>
          <CyberBtn onClick={() => navigate('/login')} style={{ fontSize: 18, padding: '18px 48px' }}>GET STARTED NOW</CyberBtn>
          <button style={{ 
            background: 'transparent', border: '1px solid var(--border-lite)', color: 'var(--text-primary)',
            padding: '18px 48px', borderRadius: '14px', fontWeight: 700, cursor: 'pointer', fontSize: 18
          }}>VIEW LIVE THREATS</button>
        </div>

        {/* Hero Image Component Mockup */}
        <div style={{ 
          marginTop: 80, width: '100%', maxWidth: 1100, height: 600, background: 'var(--bg-surface)', 
          borderRadius: 32, border: '1px solid var(--border-main)', boxShadow: 'var(--shadow-md)',
          position: 'relative', overflow: 'hidden', padding: 4, zIndex: 1
        }}>
          <div style={{ width: '100%', height: '100%', borderRadius: 28, background: 'url("https://images.unsplash.com/photo-1550751827-4bd374c3f58b?auto=format&fit=crop&q=80&w=2070") center/cover' }} />
          <div style={{ 
            position: 'absolute', inset: 0, background: 'linear-gradient(to bottom, transparent 40%, #000 100%)',
            display: 'flex', flexDirection: 'column', justifyContent: 'flex-end', padding: 60, textAlign: 'left'
          }}>
            <h3 style={{ fontSize: 32, fontWeight: 700, marginBottom: 16 }}>Unified Intelligence Dashboard</h3>
            <p style={{ color: 'var(--text-secondary)', maxWidth: 500 }}>Real-time monitoring and behavioral analysis combined into a single, intuitive interface.</p>
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section style={{ padding: '100px 8%' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 32 }}>
          {FEATURES.map(f => (
            <div key={f.title} style={{ 
              padding: 40, borderRadius: 24, background: 'var(--bg-surface)', border: '1px solid var(--border-lite)',
              transition: 'all 0.3s', cursor: 'default'
            }} onMouseEnter={e => e.currentTarget.style.borderColor = 'var(--border-main)'} onMouseLeave={e => e.currentTarget.style.borderColor = 'var(--border-lite)'}>
              <div style={{ fontSize: 40, marginBottom: 24 }}>{f.icon}</div>
              <h3 style={{ fontSize: 24, fontWeight: 700, marginBottom: 16 }}>{f.title}</h3>
              <p style={{ color: 'var(--text-secondary)', lineHeight: 1.6 }}>{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Steps */}
      <section style={{ padding: '100px 8%', textAlign: 'center', background: 'var(--bg-base)' }}>
        <h2 style={{ fontSize: 48, fontWeight: 800, marginBottom: 60 }}>Combat Scams in 3 Steps</h2>
        <div style={{ display: 'flex', justifyContent: 'center', gap: 80, flexWrap: 'wrap' }}>
          {STEPS.map(s => (
            <div key={s.n} style={{ maxWidth: 280, textAlign: 'left' }}>
              <div style={{ fontSize: 64, fontWeight: 900, color: 'rgba(153, 242, 209, 0.1)', marginBottom: -30 }}>{s.n}</div>
              <h4 style={{ fontSize: 22, fontWeight: 700, marginBottom: 12, position: 'relative' }}>{s.title}</h4>
              <p style={{ color: 'var(--text-secondary)', lineHeight: 1.5 }}>{s.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Final CTA */}
      <section style={{ padding: '120px 8%', textAlign: 'center' }}>
        <div style={{ 
          padding: '80px', borderRadius: 40, background: 'var(--gradient-main)', color: '#000',
          display: 'flex', flexDirection: 'column', alignItems: 'center'
        }}>
          <h2 style={{ fontSize: 56, fontWeight: 900, marginBottom: 24 }}>Stay Ahead of Scammers.</h2>
          <p style={{ fontSize: 20, fontWeight: 600, maxWidth: 500, marginBottom: 40, opacity: 0.8 }}>Join over 50,000+ users protected by Alerta AI globally.</p>
          <button style={{ 
            background: '#000', color: '#fff', border: 'none', padding: '18px 60px', borderRadius: 16, 
            fontSize: 20, fontWeight: 700, cursor: 'pointer', transition: 'all 0.3s' 
          }} onMouseEnter={e => e.currentTarget.style.transform = 'scale(1.05)'} onMouseLeave={e => e.currentTarget.style.transform = 'scale(1)'}>
            GET ALERTA FREE
          </button>
        </div>
      </section>

      <footer style={{ padding: '60px 8%', borderTop: '1px solid var(--border-lite)', textAlign: 'center', color: 'var(--text-muted)', fontSize: 14 }}>
        <div style={{ marginBottom: 24, fontSize: 18, fontWeight: 700, color: 'var(--text-secondary)' }}>ALERTA AI</div>
        <p>© 2026 Alerta Defense Systems. All Rights Reserved.</p>
      </footer>
    </div>
  )
}
