import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../stores'
import { CyberBtn } from '../components/ui'
import toast from 'react-hot-toast'
import { GoogleLogin } from '@react-oauth/google'

export default function LoginPage() {
  const [email, setEmail]    = useState('admin@netwatch.ai')
  const [password, setPassword] = useState('admin123')
  const [loading, setLoading] = useState(false)
  
  const { login, googleLogin, bypassLogin } = useAuth()
  const navigate = useNavigate()

  const handleLogin = async () => {
    setLoading(true)
    try {
      await login(email, password)
      toast.success('ACCESS INITIALIZED')
      navigate('/')
    } catch (e: any) {
      toast.error(e.response?.data?.detail || 'INVALID CREDENTIALS')
    } finally {
      setLoading(false)
    }
  }

  const handleBypass = () => {
    setLoading(true)
    // Synchronous Local Handshake
    bypassLogin()
    toast.success('DEV ACCESS AUTHORIZED')
    navigate('/')
  }

  const handleGoogleSuccess = async (res: any) => {
    setLoading(true)
    try {
      await googleLogin(res.credential)
      toast.success('FEDERATED IDENTITY VERIFIED')
      navigate('/')
    } catch (e: any) {
      toast.error(e.response?.data?.detail || 'GOOGLE AUTH PROTOCOL ERROR')
    } finally {
      setLoading(false)
    }
  }

  const inputStyle: React.CSSProperties = {
    width: '100%', padding: '16px 24px', borderRadius: 16, background: 'rgba(255,255,255,0.03)',
    border: '1px solid var(--border-lite)', color: '#fff', outline: 'none', transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
    fontSize: 15, fontWeight: 500
  }

  return (
    <div style={{
      height: '100vh', background: 'var(--bg-root)', display: 'flex', alignItems: 'center', justifyContent: 'center',
      position: 'relative', overflow: 'hidden'
    }} onKeyDown={e => e.key === 'Enter' && handleLogin()}>
      
      {/* Dynamic Background Effects */}
      <div style={{
        position: 'absolute', width: '100%', height: '100%',
        background: 'radial-gradient(circle at 80% 20%, rgba(29, 233, 182, 0.04) 0%, transparent 40%), radial-gradient(circle at 20% 80%, rgba(153, 242, 209, 0.03) 0%, transparent 40%)',
        zIndex: 0
      }} />

      <div style={{
        width: 440, padding: 50, borderRadius: 28 , background: 'rgba(13, 17, 23, 0.8)',
        backdropFilter: 'blur(32px)', border: '1px solid var(--border-lite)',
        boxShadow: '0 24px 80px rgba(0,0,0,0.8)', zIndex: 1, textAlign: 'center',
        animation: 'float-up 0.5s cubic-bezier(0.16, 1, 0.3, 1)'
      }}>
        {/* Tactical Logo - Transparent */}
        <div style={{ marginBottom: 32, textAlign: 'center' }}>
          <img 
            src="/logo_alerta_transparent.png" 
            alt="ALERTA" 
            style={{ 
              width: 180, 
              filter: 'drop-shadow(0 0 20px rgba(29, 233, 182, 0.2)) invert(0.9)' 
            }} 
          />
        </div>

        <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 24, fontWeight: 900, letterSpacing: 4, marginBottom: 8, color: '#fff' }}>GATEWAY SECURE</h2>
        <p style={{ fontSize: 12, color: 'var(--text-muted)', fontWeight: 800, letterSpacing: 2, marginBottom: 32, textTransform: 'uppercase' }}>Initialize System Authentication</p>

        {/* SECURE LOGIN OPTIONS */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          
          {/* OFFICIAL GOOGLE IDENTITY PROTOCOL */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div style={{ display: 'flex', justifyContent: 'center', width: '100%', overflow: 'hidden', borderRadius: 12 }}>
              <GoogleLogin
                onSuccess={handleGoogleSuccess}
                onError={() => toast.error('GOOGLE CLIENT AUTHENTICATION FAILED')}
                theme="filled_black"
                shape="pill"
                text="continue_with"
                width="340px"
              />
            </div>
            
            {/* TACTICAL DEV BYPASS */}
            <button 
              onClick={handleBypass}
              style={{
                width: '100%', padding: '12px', borderRadius: 12, background: 'rgba(255,255,255,0.03)',
                color: 'var(--text-ghost)', border: '1px solid var(--border-lite)', fontSize: 11,
                fontWeight: 900, cursor: 'pointer', transition: '0.2s', letterSpacing: 1,
                textTransform: 'uppercase'
              }}
              onMouseEnter={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.08)'; e.currentTarget.style.color = '#fff' }}
              onMouseLeave={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.03)'; e.currentTarget.style.color = 'var(--text-ghost)' }}
            >
              Authorize via Tactical Dev Bypass
            </button>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 16, margin: '8px 0' }}>
            <div style={{ flex: 1, height: 1, background: 'var(--border-lite)' }} />
            <span style={{ fontSize: 10, fontWeight: 900, color: 'var(--text-ghost)', letterSpacing: 1.5 }}>OR USE ENCRYPTED ID</span>
            <div style={{ flex: 1, height: 1, background: 'var(--border-lite)' }} />
          </div>

          {/* Email / JWT Auth */}
          <div style={{ textAlign: 'left' }}>
            <input 
              value={email} onChange={e => setEmail(e.target.value)}
              placeholder="OPERATOR EMAIL"
              style={inputStyle}
              onFocus={e => e.currentTarget.style.borderColor = 'var(--alerta-mint)'}
              onBlur={e => e.currentTarget.style.borderColor = 'var(--border-lite)'}
            />
          </div>

          <div style={{ textAlign: 'left' }}>
            <input 
              type="password" value={password} onChange={e => setPassword(e.target.value)}
              placeholder="ACCESS KEY"
              style={inputStyle}
              onFocus={e => e.currentTarget.style.borderColor = 'var(--alerta-mint)'}
              onBlur={e => e.currentTarget.style.borderColor = 'var(--border-lite)'}
            />
          </div>

          <CyberBtn onClick={handleLogin} disabled={loading} style={{ width: '100%', padding: '18px', fontSize: 13, fontWeight: 900, marginTop: 8, letterSpacing: 2 }}>
            {loading ? 'VERIFYING JWT...' : 'AUTHORIZE ACCESS'}
          </CyberBtn>
        </div>

        <div style={{ marginTop: 32, fontSize: 10, color: 'var(--text-ghost)', fontWeight: 800, letterSpacing: 1.5, background: 'rgba(255,255,255,0.02)', padding: '12px', borderRadius: 12, border: '1px solid var(--border-lite)' }}>
          ENCRYPTION: AES-256-AES &nbsp;&nbsp;|&nbsp;&nbsp; PROTOCOL: JWT-RSA
        </div>
      </div>

      <style>{`
        @keyframes float-up { from { opacity: 0; transform: translateY(20px); } to { opacity: 1; transform: translateY(0); } }
      `}</style>
    </div>
  )
}
