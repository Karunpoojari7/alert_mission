import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../stores'
import toast from 'react-hot-toast'

export default function LoginPage() {
  const [email, setEmail] = useState('admin@netwatch.ai')
  const [pw, setPw] = useState('admin123')
  const [loading, setLoading] = useState(false)
  const { login, user } = useAuth()
  const navigate = useNavigate()

  useEffect(() => { if (user) navigate('/') }, [user])

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    try {
      await login(email, pw)
      navigate('/')
    } catch {
      toast.error('Invalid credentials')
    } finally { setLoading(false) }
  }

  return (
    <div style={{
      minHeight: '100vh', background: 'var(--bg-void)', display: 'flex',
      alignItems: 'center', justifyContent: 'center',
      backgroundImage: `
        radial-gradient(ellipse 60% 60% at 30% 50%, rgba(0,245,255,0.04), transparent),
        radial-gradient(ellipse 40% 60% at 70% 50%, rgba(136,85,255,0.04), transparent),
        repeating-linear-gradient(0deg, transparent, transparent 49px, rgba(0,245,255,0.03) 49px, rgba(0,245,255,0.03) 50px),
        repeating-linear-gradient(90deg, transparent, transparent 49px, rgba(0,245,255,0.03) 49px, rgba(0,245,255,0.03) 50px)
      `,
    }}>
      {/* Decorative corner brackets */}
      <div style={{ position: 'absolute', top: 24, left: 24 }}>
        {['0x4E57', '192.168.1.0/24', 'SECURE CHANNEL'].map((t,i) => (
          <div key={i} style={{ fontFamily: 'var(--font-mono)', fontSize: 9, color: 'var(--text-dim)', letterSpacing: 2, marginBottom: 4 }}>{t}</div>
        ))}
      </div>
      <div style={{ position: 'absolute', top: 24, right: 24, textAlign: 'right' }}>
        <div style={{ fontFamily: 'var(--font-mono)', fontSize: 9, color: 'var(--text-dim)', letterSpacing: 2 }}>v3.0.0</div>
        <div style={{ fontFamily: 'var(--font-mono)', fontSize: 9, color: 'var(--green)', letterSpacing: 2 }}>● ONLINE</div>
      </div>

      <div style={{ width: 400, position: 'relative' }}>
        {/* Corner decorations */}
        {[{t:0,l:0,bt:'top',bl:'left'},{t:0,r:0,bt:'top',br:'right'},{b:0,l:0,bb:'bottom',bl:'left'},{b:0,r:0,bb:'bottom',br:'right'}].map((pos:any, i) => (
          <div key={i} style={{
            position: 'absolute', width: 20, height: 20,
            borderTop: pos.bt ? '2px solid var(--cyan)' : undefined,
            borderBottom: pos.bb ? '2px solid var(--cyan)' : undefined,
            borderLeft: pos.bl ? '2px solid var(--cyan)' : undefined,
            borderRight: pos.br ? '2px solid var(--cyan)' : undefined,
            ...pos,
          }}/>
        ))}

        <div style={{
          background: 'var(--bg-deep)', border: '1px solid var(--cyan-border)',
          borderRadius: 8, padding: '40px 36px',
          boxShadow: '0 0 60px rgba(0,245,255,0.06), inset 0 1px 0 rgba(0,245,255,0.1)',
        }}>
          {/* Logo */}
          <div style={{ textAlign: 'center', marginBottom: 36 }}>
            <div style={{
              display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
              width: 60, height: 60, borderRadius: 12, marginBottom: 16,
              background: 'linear-gradient(135deg, rgba(0,245,255,0.15), rgba(136,85,255,0.15))',
              border: '1px solid var(--cyan-border)',
              boxShadow: '0 0 30px rgba(0,245,255,0.2)',
              fontFamily: 'var(--font-display)', fontSize: 24, color: 'var(--cyan)',
            }}>N</div>
            <div style={{ fontFamily: 'var(--font-display)', fontSize: 22, fontWeight: 900, color: 'var(--cyan)', letterSpacing: 6, textShadow: '0 0 20px rgba(0,245,255,0.5)' }}>
              NETWATCH
            </div>
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: 10, color: 'var(--text-dim)', letterSpacing: 4, marginTop: 4 }}>
              AI SECURITY PLATFORM
            </div>
          </div>

          <form onSubmit={handleLogin}>
            <div style={{ marginBottom: 16 }}>
              <label style={{ display: 'block', fontFamily: 'var(--font-mono)', fontSize: 9, color: 'var(--cyan)', letterSpacing: 3, marginBottom: 8 }}>
                OPERATOR ID
              </label>
              <input value={email} onChange={e => setEmail(e.target.value)}
                style={{
                  width: '100%', padding: '12px 14px',
                  background: 'rgba(0,245,255,0.04)', border: '1px solid var(--cyan-border)',
                  borderRadius: 6, color: 'var(--text-primary)',
                  fontFamily: 'var(--font-mono)', fontSize: 12, outline: 'none',
                  transition: 'border-color 0.15s',
                }}
                onFocus={e => e.target.style.borderColor = 'var(--cyan)'}
                onBlur={e => e.target.style.borderColor = 'var(--cyan-border)'}
                placeholder="user@domain.com" type="email" required />
            </div>
            <div style={{ marginBottom: 28 }}>
              <label style={{ display: 'block', fontFamily: 'var(--font-mono)', fontSize: 9, color: 'var(--cyan)', letterSpacing: 3, marginBottom: 8 }}>
                ACCESS KEY
              </label>
              <input value={pw} onChange={e => setPw(e.target.value)}
                style={{
                  width: '100%', padding: '12px 14px',
                  background: 'rgba(0,245,255,0.04)', border: '1px solid var(--cyan-border)',
                  borderRadius: 6, color: 'var(--text-primary)',
                  fontFamily: 'var(--font-mono)', fontSize: 12, outline: 'none',
                  transition: 'border-color 0.15s',
                }}
                onFocus={e => e.target.style.borderColor = 'var(--cyan)'}
                onBlur={e => e.target.style.borderColor = 'var(--cyan-border)'}
                type="password" required />
            </div>
            <button type="submit" disabled={loading} style={{
              width: '100%', padding: '14px',
              background: loading ? 'rgba(0,245,255,0.06)' : 'linear-gradient(135deg, rgba(0,245,255,0.12), rgba(136,85,255,0.12))',
              border: '1px solid var(--cyan)', borderRadius: 6,
              color: loading ? 'var(--text-dim)' : 'var(--cyan)',
              fontFamily: 'var(--font-display)', fontSize: 13, fontWeight: 700,
              letterSpacing: 4, cursor: loading ? 'not-allowed' : 'pointer',
              boxShadow: loading ? 'none' : '0 0 20px rgba(0,245,255,0.15)',
              transition: 'all 0.2s',
            }}>
              {loading ? 'AUTHENTICATING...' : 'INITIALIZE ACCESS'}
            </button>
          </form>

          <div style={{ marginTop: 20, textAlign: 'center', fontFamily: 'var(--font-mono)', fontSize: 9, color: 'var(--text-dim)', letterSpacing: 1 }}>
            DEFAULT: admin@netwatch.ai / admin123
          </div>
        </div>
      </div>
    </div>
  )
}
