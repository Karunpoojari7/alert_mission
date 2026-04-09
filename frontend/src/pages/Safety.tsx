import { useState } from 'react'
import { Panel, CyberBtn } from '../components/ui'
import toast from 'react-hot-toast'
import { useNavigate } from 'react-router-dom'

const INITIAL_POSTS = [
  { 
    id: 1, author: 'Meta_Safety_Official', avatar: '🛡️',
    title: 'Instagram Phishing Alert: "Blue Check" DM',
    content: 'A new surge of DMs claiming to offer free Blue Check verification. These links are engineered to harvest your 2FA backup codes. Meta will NEVER ask for codes via DM. Stay vigilant.',
    tags: ['Instagram', 'Phishing', 'Critical'],
    time: '20m ago', likes: 1242, liked: false, link: 'https://help.instagram.com/scams'
  },
  { 
    id: 2, author: 'UPI_Security_India', avatar: '🇮🇳',
    title: 'GUIDE: Verifying PIN-Request Authenticity',
    content: 'IMPORTANT: You never need to enter your UPI PIN to RECEIVE money. If a "Reward" or "Refund" asks for your PIN, it is a 100% scam attempt. Report immediately via Alerta OS.',
    tags: ['UPI', 'Guide', 'Finance'],
    time: '1h ago', likes: 890, liked: false, link: 'https://www.npci.org.in/'
  },
  { 
    id: 3, author: 'Student_Shield', avatar: '🎓',
    title: 'Telegram "Freelance Tasks" Fraud',
    content: 'Students are reporting "Like & Earn" tasks on Telegram. These start with small payouts but escalate into "Investment Tasks" that drain your bank account. Total losses reported: ₹4.2Cr this week.',
    tags: ['Telegram', 'Students', 'High-Risk'],
    time: '4h ago', likes: 2310, liked: false
  },
  { 
    id: 4, author: 'WhatsApp_Business', avatar: '💬',
    title: 'International Job Offer Call Clusters',
    content: 'Clusters of calls from +92, +44, and +254 claiming to be HR from global firms. They offer ₹5000/day for simplified tasks. This is a "Task-Based Phishing" operation.',
    tags: ['WhatsApp', 'Job Scam', 'Critical'],
    time: '6h ago', likes: 412, liked: false
  }
]

export default function Safety() {
  const navigate = useNavigate()
  const [posts, setPosts] = useState(INITIAL_POSTS)
  const [search, setSearch] = useState('')
  const [showReportMenu, setShowReportMenu] = useState(false)

  const handleLike = (id: number) => {
    setPosts(prev => prev.map(p => {
      if (p.id === id) {
        return { ...p, likes: p.liked ? p.likes - 1 : p.likes + 1, liked: !p.liked }
      }
      return p
    }))
  }

  const handleShare = (title: string) => {
    navigator.clipboard.writeText(`Security Alert: ${title} - Tracked via Alerta OS`);
    toast.success('SECURITY ALERT LINK COPIED');
  }

  return (
    <div style={{ padding: 40, maxWidth: 1000, margin: '0 auto', display: 'flex', flexDirection: 'column', gap: 32, animation: 'float-up 0.4s ease-out' }}>
      
      {/* Community Offers & Live Updates Ticker */}
      <div style={{ background: 'var(--bg-base)', border: '1px solid var(--border-lite)', borderRadius: 16, padding: '12px 24px', overflow: 'hidden', position: 'relative' }}>
         <div style={{ display: 'flex', gap: 40, width: 'max-content', animation: 'ticker-scroll 30s linear infinite' }}>
            {[
              "🔥 LIVE: New UPI Phishing Vector Detected in Karnataka Cluster",
              "✅ COMMUNITY OFFER: Free Security Audit for verified student accounts",
              "⚠️ ALERT: WhatsApp Hijacking wave targeting +91 numbers today",
              "🌟 TOP GUIDE: How to secure your Aadhar-linked Biometrics",
              "💎 REWARD: Early bird tokens for verified scam reporters active now!"
            ].map((msg, i) => (
              <span key={i} style={{ fontSize: 11, fontWeight: 900, color: 'var(--alerta-mint)', letterSpacing: 1 }}>{msg.toUpperCase()}</span>
            ))}
         </div>
      </div>

      {/* Interactive Search & Multi-Channel Report */}
      <div style={{ display: 'flex', gap: 16, position: 'relative' }}>
        <div style={{ flex: 1 }}>
          <input 
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search verified guides, scam clusters, or keywords..."
            style={{
              width: '100%', padding: '18px 28px', borderRadius: '18px', background: 'var(--bg-surface)',
              border: '1px solid var(--border-lite)', color: '#fff', fontSize: 16, outline: 'none',
              transition: '0.2s'
            }}
          />
        </div>
        
        <div style={{ position: 'relative' }}>
          <CyberBtn onClick={() => setShowReportMenu(!showReportMenu)}>📢 REPORT TO COMMUNITY</CyberBtn>
          
          {showReportMenu && (
            <div style={{ 
              position: 'absolute', top: '120%', right: 0, width: 340, background: 'var(--bg-surface)', 
              borderRadius: 24, border: '1px solid var(--border-main)', padding: 16, zIndex: 1000,
              boxShadow: 'var(--shadow-glow)', animation: 'float-up 0.2s ease-out',
              backdropFilter: 'blur(16px)'
            }}>
               <div style={{ fontSize: 10, fontWeight: 900, color: 'var(--alerta-mint)', padding: '0 14px 12px', letterSpacing: 2, borderBottom: '1px solid var(--border-lite)', marginBottom: 12 }}>THREAT INTEL DIRECTORY</div>
               
               <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                 {[
                   { n: 'WhatsApp', i: '💬', c: '#25D366', u: 'https://wa.me/help' },
                   { n: 'Instagram', i: '📸', c: '#E4405F', u: 'https://help.instagram.com/scams' },
                   { n: 'Facebook', i: '👥', c: '#1877F2', u: 'https://www.facebook.com/hacked' },
                   { n: 'r/Cyber', i: '🤖', c: '#FF4500', u: 'https://www.reddit.com/r/cybersecurity/' },
                   { n: 'Discord', i: '🎮', c: '#5865F2', u: 'https://discord.gg/security' },
                   { n: 'LinkedIn', i: '💼', c: '#0A66C2', u: 'https://www.linkedin.com/groups/38412/' },
                   { n: 'X / Intel', i: '🐦', c: '#1DA1F2', u: 'https://twitter.com/search?q=cybersecurity' },
                   { n: 'Telegram', i: '✈️', c: '#26A5E4', u: 'https://t.me/threatintel' }
                 ].map(s => (
                   <button 
                    key={s.n}
                    onClick={() => { window.open(s.u, '_blank'); setShowReportMenu(false); }}
                    style={{ 
                     padding: '12px', borderRadius: 16, border: '1px solid var(--border-lite)', 
                     background: 'rgba(255,255,255,0.02)', display: 'flex', alignItems: 'center', gap: 10, 
                     color: '#fff', cursor: 'pointer', transition: '0.2s', textAlign: 'left'
                   }} onMouseEnter={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.05)'; e.currentTarget.style.borderColor = s.c; }} onMouseLeave={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.02)'; e.currentTarget.style.borderColor = 'var(--border-lite)'; }}>
                     <span style={{ fontSize: 18 }}>{s.i}</span>
                     <div style={{ fontSize: 11, fontWeight: 800 }}>{s.n}</div>
                   </button>
                 ))}
               </div>

               <div style={{ marginTop: 16, paddingTop: 16, borderTop: '1px solid var(--border-lite)' }}>
                  <div style={{ fontSize: 10, fontWeight: 900, color: 'var(--text-muted)', marginBottom: 12, padding: '0 4px' }}>FOLLOW OFFICIAL HANDLES</div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                     {[
                       { n: 'Meta Safety (Official)', u: 'https://www.facebook.com/MetaSafety' },
                       { n: 'CERT-IN India (Official)', u: 'https://twitter.com/certin' },
                       { n: 'I4C Cyber Cell (MHA)', u: 'https://twitter.com/cyberdost' }
                     ].map(f => (
                       <button key={f.n} onClick={() => window.open(f.u, '_blank')} 
                        style={{ width: '100%', padding: '10px 14px', borderRadius: 12, background: 'rgba(153, 242, 209, 0.05)', border: '1px solid rgba(153, 242, 209, 0.1)', color: 'var(--alerta-mint)', fontSize: 11, fontWeight: 900, cursor: 'pointer', textAlign: 'left', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                         {f.n} <span>→</span>
                       </button>
                     ))}
                  </div>
               </div>
            </div>
          )}
        </div>
      </div>

      {/* Verified Tag Bar */}
      <div style={{ display: 'flex', gap: 12, overflowX: 'auto', paddingBottom: 10 }}>
        {['ALL INTEL', 'GUIDES', 'METRICS', 'HACK ALERTS', 'STUDENT PROTECTION', 'INSTANT OFFERS'].map(t => (
          <button key={t} style={{
            padding: '8px 20px', borderRadius: 100, border: '1px solid var(--border-lite)',
            background: 'rgba(255,255,255,0.03)', color: 'var(--text-muted)', fontSize: 11, fontWeight: 900,
            cursor: 'pointer', whiteSpace: 'nowrap', transition: '0.2s'
          }}>{t}</button>
        ))}
      </div>

      {/* Dynamic Feed */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
        {posts.filter(p => p.title.toLowerCase().includes(search.toLowerCase())).map(post => (
          <div key={post.id} style={{
            background: 'var(--bg-surface)', borderRadius: 28, border: '1px solid var(--border-lite)',
            padding: 32, transition: 'all 0.3s', boxShadow: 'var(--shadow-md)',
            animation: 'float-up 0.3s ease'
          }}>
            
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                <div style={{ 
                  width: 48, height: 48, borderRadius: 16, background: 'var(--bg-base)', 
                  border: '1px solid var(--border-lite)', display: 'flex', alignItems: 'center', 
                  justifyContent: 'center', fontSize: 24
                }}>
                  {post.avatar}
                </div>
                <div>
                  <div style={{ fontSize: 15, fontWeight: 800, color: 'var(--text-primary)' }}>{post.author}</div>
                  <div style={{ fontSize: 13, color: 'var(--text-ghost)', fontWeight: 600 }}>{post.time} • VERIFIED INTEL</div>
                </div>
              </div>
              <div style={{ display: 'flex', gap: 8 }}>
                {post.tags.map(t => (
                  <span key={t} style={{ 
                    fontSize: 10, fontWeight: 900, padding: '5px 12px', borderRadius: 8, 
                    background: t === 'Critical' ? 'rgba(255,45,85,0.1)' : 'rgba(255,255,255,0.03)', 
                    border: `1px solid ${t === 'Critical' ? 'rgba(255,45,85,0.2)' : 'var(--border-lite)'}`,
                    color: t === 'Critical' ? 'var(--critical)' : 'var(--text-muted)',
                    letterSpacing: 1
                  }}>{t.toUpperCase()}</span>
                ))}
              </div>
            </div>

            <h3 style={{ fontSize: 24, fontWeight: 900, marginBottom: 16, lineHeight: 1.3 }}>{post.title}</h3>
            <p style={{ color: 'var(--text-secondary)', lineHeight: 1.7, fontSize: 16, marginBottom: 28 }}>{post.content}</p>

            <div style={{ display: 'flex', gap: 32, borderTop: '1px solid var(--border-lite)', paddingTop: 24 }}>
              <button 
                onClick={() => handleLike(post.id)}
                style={{ 
                  background: 'transparent', border: 'none', 
                  color: post.liked ? 'var(--alerta-mint)' : 'var(--text-muted)', 
                  fontWeight: 800, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 10, fontSize: 14,
                  transition: '0.2s'
                }}>
                <span style={{ fontSize: 20 }}>{post.liked ? '💚' : '🤍'}</span> {post.likes} <span style={{ fontSize: 12, fontWeight: 600 }}>HELPFUL</span>
              </button>
              <button 
                onClick={() => handleShare(post.title)}
                style={{ background: 'transparent', border: 'none', color: 'var(--text-muted)', fontWeight: 800, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 10, fontSize: 14 }}>
                <span style={{ fontSize: 20 }}>🔗</span> <span style={{ fontSize: 12, fontWeight: 600 }}>SHARE INTEL</span>
              </button>
              {post.link && (
                <button 
                  onClick={() => window.open(post.link, '_blank')}
                  style={{ background: 'transparent', border: 'none', color: 'var(--alerta-mint)', fontWeight: 800, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 10, fontSize: 14 }}>
                  <span style={{ fontSize: 20 }}>📖</span> <span style={{ fontSize: 12, fontWeight: 600 }}>VIEW GUIDE</span>
                </button>
              )}
            </div>
          </div>
        ))}
      </div>

      <div style={{ textAlign: 'center', padding: 60, color: 'var(--text-ghost)', fontSize: 13, fontWeight: 800, letterSpacing: 2 }}>
        LATEST CRYPTOGRAPHIC VERIFICATION: {new Date().toLocaleTimeString()}
      </div>
      
      <style>{`
        @keyframes float-up { from { opacity: 0; transform: translateY(20px); } to { opacity: 1; transform: translateY(0); } }
        @keyframes ticker-scroll { 0% { transform: translateX(0); } 100% { transform: translateX(-50%); } }
      `}</style>
    </div>
  )
}
