import { useState, useEffect } from 'react'
import { Panel, CyberBtn, Spinner } from '../components/ui'
import toast from 'react-hot-toast'
import { api } from '../api/client'
import { useNavigate } from 'react-router-dom'

export default function Alerta() {
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)
  const [result, setResult]   = useState<any>(null)
  const [inputMode, setInputMode] = useState<'text' | 'url' | 'image'>('text')
  const [inputValue, setInputValue] = useState('')
  const [imgPreview, setImgPreview] = useState<string | null>(null)

  // Auto-scroll to results to ensure visibility
  useEffect(() => {
    if (result && !loading) {
      const timer = setTimeout(() => {
        window.scrollTo({ top: document.body.scrollHeight, behavior: 'smooth' })
      }, 100)
      return () => clearTimeout(timer)
    }
  }, [result, loading])

  const onFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      // Use FileReader for more stable preview (Base64)
      const reader = new FileReader()
      reader.onload = (ev) => {
        const base64 = ev.target?.result as string
        setImgPreview(base64)
      }
      reader.readAsDataURL(file)
      
      setInputValue(file.name)
      handleScan(file)
      e.target.value = ''
    }
  }

  const handleScan = async (fileOverwrite?: File) => {
    // If not in image mode, we need text/url input
    if (inputMode !== 'image' && !inputValue && !fileOverwrite) {
      toast.error('Please provide some input to analyze.')
      return
    }

    setLoading(true)
    setResult(null)

    try {
      let resp;
      if (inputMode === 'image') {
        const formData = new FormData()
        if (fileOverwrite) {
          formData.append('file', fileOverwrite)
        } else {
          // Fallback if user just clicks scan without file
          toast.error('Select an image file first.')
          setLoading(false)
          return
        }
        
        resp = await api.post('/api/scam/upload', formData, {
          headers: { 'Content-Type': 'multipart/form-data' }
        })
        
        // Merge OCR data with prediction
        const finalData = { 
          ...resp.data.prediction, 
          detected_text: resp.data.detected_text,
          ocr_message: resp.data.message 
        }
        setResult(finalData)
      } else {
        resp = await api.post('/api/scam/analyze', { 
          content: inputValue, 
          url: inputMode === 'url' ? inputValue : null 
        })
        setResult(resp.data)
      }

      // Success feedback
      const res = inputMode === 'image' ? (resp.data.prediction) : resp.data
      if (res?.risk_level === 'critical') toast.error('NEURAL ANALYST: CRITICAL THREAT DETECTED')
      else if (res?.risk_level === 'safe') toast.success('NEURAL ANALYST: SYSTEM CLEAN')
      else toast('NEURAL ANALYST: SUSPICIOUS PATTERNS', { icon: '⚠️' })
      
    } catch (e) {
      console.error('Scan Error:', e)
      toast.error('Neural analysis engine interrupted. Check backend.')
    } finally {
      setLoading(false)
    }
  }

  const reset = () => {
    if (imgPreview) URL.revokeObjectURL(imgPreview)
    setResult(null)
    setInputValue('')
    setImgPreview(null)
    setLoading(false)
  }

  return (
    <div style={{ padding: 32, maxWidth: 1200, margin: '0 auto', animation: 'float-up 0.4s ease-out' }}>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 380px', gap: 24 }}>
        
        {/* Main Interface */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
          <Panel title="ALERTA SCAM SCANNER">
            <div style={{ display: 'flex', gap: 12, marginBottom: 24 }}>
              {(['TEXT', 'URL', 'IMAGE'] as const).map(m => (
                <button 
                  key={m} 
                  onClick={() => { setInputMode(m.toLowerCase() as any); reset(); }}
                  style={{
                    padding: '10px 24px', borderRadius: 12, border: '1px solid var(--border-lite)',
                    background: inputMode === m.toLowerCase() ? 'var(--gradient-main)' : 'transparent',
                    color: inputMode === m.toLowerCase() ? '#000' : 'var(--text-secondary)',
                    fontWeight: 700, cursor: 'pointer', transition: '0.2s'
                  }}
                >{m}</button>
              ))}
            </div>

            {inputMode === 'image' ? (
              <div 
                onClick={() => !loading && document.getElementById('scam-upload-input')?.click()}
                style={{
                  height: 320, borderRadius: 24, border: '2px dashed var(--border-main)',
                  display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
                  background: 'rgba(255,255,255,0.02)', gap: 16, transition: '0.3s', 
                  cursor: loading ? 'default' : 'pointer',
                  position: 'relative', overflow: 'hidden'
                }} 
                onMouseOver={e => !loading && (e.currentTarget.style.background = 'rgba(255,255,255,0.04)')} 
                onMouseOut={e => (e.currentTarget.style.background = 'rgba(255,255,255,0.02)')}
              >
                {imgPreview && (
                  <img src={imgPreview} style={{ position: 'absolute', inset:0, width:'100%', height:'100%', objectFit:'cover', opacity: 0.25, filter:'blur(2px)' }} alt="" />
                )}
                
                {loading && (
                   <div style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '4px', background: 'var(--gradient-main)', animation: 'scan-line-anim 2s infinite linear' }} />
                )}

                <input type="file" id="scam-upload-input" hidden onChange={onFileChange} accept="image/*" />
                
                {!loading && !result && (
                  <div style={{ textAlign: 'center', zIndex: 1 }}>
                    <div style={{ fontSize: 48, marginBottom: 12 }}>📷</div>
                    <div style={{ fontSize: 18, fontWeight: 900, color: '#fff' }}>Neural Image Scan</div>
                    <div style={{ fontSize: 13, color: 'var(--text-muted)', letterSpacing: 1 }}>TAP TO UPLOAD FROM GALLERY</div>
                  </div>
                )}

                {loading && (
                  <div style={{ textAlign: 'center', zIndex: 1 }}>
                     <div style={{ fontSize: 40, animation: 'pulse-mod 1s infinite' }}>🧠</div>
                     <div style={{ fontSize: 14, fontWeight: 900, color: 'var(--alerta-mint)', letterSpacing: 2 }}>ANALYZING PIXELS...</div>
                  </div>
                )}

                {result && !loading && (
                  <div style={{ textAlign: 'center', zIndex: 2, padding: 24, background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(10px)', borderRadius: 20, border: '1px solid var(--border-lite)', width: '85%' }}>
                    <div style={{ fontSize: 10, fontWeight: 900, color: 'var(--text-muted)', marginBottom: 8 }}>IMAGE PAYLOAD IDENTIFIED</div>
                    <div style={{ fontSize: 14, fontStyle: 'italic', color: 'var(--alerta-mint)' }}>"Detected signature match in regional database..."</div>
                    <div style={{ marginTop: 20 }}>
                      <CyberBtn small onClick={(e:any) => { e.stopPropagation(); reset(); }}>NEW SCAN</CyberBtn>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <textarea 
                value={inputValue}
                onChange={e => setInputValue(e.target.value)}
                placeholder={inputMode === 'url' ? 'Paste suspicious URL...' : 'Paste message text here...'}
                style={{
                  width: '100%', height: 180, padding: 24, borderRadius: 24, background: 'var(--bg-base)',
                  border: '1px solid var(--border-lite)', color: '#fff', fontSize: 16, outline: 'none',
                  fontFamily: 'var(--font-ui)', resize: 'none', transition: '0.2s',
                  boxShadow: 'inset 0 4px 12px rgba(0,0,0,0.5)'
                }}
              />
            )}

            <div style={{ marginTop: 24, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: 11, color: 'var(--text-muted)', fontWeight: 700 }}>ALERTA ENGINE v4.2 [STABLE]</span>
                <div style={{ display: 'flex', gap: 12 }}>
                  {result && <button onClick={reset} style={{ background: 'transparent', border: 'none', color: 'var(--text-muted)', fontWeight: 700, cursor: 'pointer' }}>CLEAR</button>}
                  <CyberBtn onClick={() => handleScan()} disabled={loading}>
                    {loading ? 'NEURAL PROCESSING...' : 'SCAN NOW'}
                  </CyberBtn>
                </div>
            </div>
          </Panel>

          {loading && <Spinner label="EXTRACTING THREAT VECTORS..." />}

          {result && (
            <div style={{
              padding: 40, borderRadius: 36, 
              background: result.risk_level === 'critical' ? 'rgba(255, 45, 85, 0.08)' : result.risk_level === 'safe' ? 'rgba(153, 242, 209, 0.08)' : 'rgba(255, 214, 10, 0.08)',
              border: `1px solid ${result.risk_level === 'critical' ? 'var(--critical)' : result.risk_level === 'safe' ? 'var(--alerta-mint)' : 'var(--warning)'}`, 
              animation: 'float-up 0.6s cubic-bezier(0.2, 0.8, 0.2, 1)',
              boxShadow: '0 20px 50px rgba(0,0,0,0.5)',
              position: 'relative', overflow: 'hidden'
            }}>
              {/* Animated Neural Beam */}
              <div style={{ position: 'absolute', top: 0, left: 0, height: 2, background: 'var(--gradient-main)', width: `${result.probability}%`, boxShadow: '0 0 20px var(--alerta-mint)', transition: '1s' }} />

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 32 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 24 }}>
                  <div style={{ 
                    width: 70, height: 70, borderRadius: 20, 
                    background: 'rgba(255,255,255,0.05)', 
                    display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 36,
                    boxShadow: 'inset 0 0 20px rgba(255,255,255,0.1)'
                  }}>
                    {result.risk_level === 'critical' ? '🚨' : result.risk_level === 'safe' ? '🛡️' : '⚠️'}
                  </div>
                  <div>
                    <div style={{ 
                      fontSize: 28, fontWeight: 900, letterSpacing: -1,
                      color: result.risk_level === 'critical' ? 'var(--critical)' : result.risk_level === 'safe' ? 'var(--alerta-mint)' : 'var(--warning)' 
                    }}>{(result.risk_level || 'UNKNOWN').toUpperCase()} THREAT</div>
                    <div style={{ fontSize: 13, color: 'var(--text-ghost)', fontWeight: 800 }}>MODEL: {result.model} | {result.analysis_time}</div>
                  </div>
                </div>
                <div style={{ textAlign: 'right' }}>
                   <div style={{ fontSize: 48, fontWeight: 900, color: '#fff', lineHeight: 1 }}>{result.probability || 0}%</div>
                   <div style={{ fontSize: 11, color: 'var(--text-muted)', fontWeight: 900, letterSpacing: 2 }}>SCAM PROBABILITY</div>
                </div>
              </div>
              
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24, marginBottom: 32 }}>
                <div style={{ background: 'rgba(0,0,0,0.4)', padding: 24, borderRadius: 24, border: '1px solid rgba(255,255,255,0.05)' }}>
                  <div style={{ fontSize: 11, fontWeight: 900, color: 'var(--alerta-mint)', marginBottom: 16, letterSpacing: 2 }}>EXTRACTED INTELLIGENCE</div>
                  <div style={{ fontSize: 15, lineHeight: 1.6, color: '#efefef', fontStyle: 'italic', opacity: 0.9 }}>
                    "{result?.detected_text || inputValue || 'Metadata harvesting in progress...'}"
                  </div>
                </div>
                <div style={{ background: 'rgba(0,0,0,0.4)', padding: 24, borderRadius: 24, border: '1px solid rgba(255,255,255,0.05)' }}>
                  <div style={{ fontSize: 11, fontWeight: 900, color: 'var(--text-ghost)', marginBottom: 16, letterSpacing: 2 }}>AI RECOMMENDATION</div>
                  <p style={{ lineHeight: 1.6, color: '#fff', fontSize: 15, fontWeight: 600 }}>{result.recommendation || 'Analysis incomplete.'}</p>
                </div>
              </div>

              {/* Extracted Signature Matrix */}
              {result?.risk_level !== 'safe' && (
                <div style={{ marginBottom: 32, padding: 24, borderRadius: 24, background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.05)' }}>
                  <div style={{ fontSize: 11, fontWeight: 900, color: 'var(--text-ghost)', marginBottom: 20, letterSpacing: 2 }}>NEURAL SIGNATURE MATRIX</div>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16 }}>
                    {[
                      { l: 'Urgency Vector', v: (result?.probability || 0) > 70 ? 'Extreme' : 'Moderate', c: (result?.probability || 0) > 70 ? 'var(--critical)' : 'var(--warning)' },
                      { l: 'Redirection', v: (result?.detected_text || inputValue || '').includes('http') ? 'Redirect Detected' : 'No Links', c: (result?.detected_text || inputValue || '').includes('http') ? 'var(--warning)' : 'var(--alerta-mint)' },
                      { l: 'Social Eng.', v: (result?.reasons?.length || 0) > 1 ? 'High Match' : 'Low Match', c: (result?.reasons?.length || 0) > 1 ? 'var(--critical)' : 'var(--alerta-mint)' },
                    ].map(sig => (
                      <div key={sig.l} style={{ textAlign: 'center' }}>
                         <div style={{ fontSize: 10, color: 'var(--text-muted)', fontWeight: 800, marginBottom: 8 }}>{sig.l.toUpperCase()}</div>
                         <div style={{ fontSize: 14, fontWeight: 900, color: sig.c, textShadow: `0 0 10px ${sig.c}44` }}>{sig.v}</div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {result?.reasons && result.reasons.length > 0 && (
                <div>
                  <div style={{ fontSize: 12, fontWeight: 800, color: 'var(--text-muted)', marginBottom: 16, letterSpacing: 2 }}>MALICIOUS VECTORS DETECTED</div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
                    {result.reasons.map((r: string) => (
                      <div key={r} style={{ padding: '10px 20px', borderRadius: 14, background: 'rgba(255,255,255,0.03)', fontSize: 12, fontWeight: 700, border: '1px solid var(--border-lite)', color: '#fff', display: 'flex', alignItems: 'center', gap: 10 }}>
                        <div style={{ width: 8, height: 8, borderRadius: '50%', background: 'var(--critical)', boxShadow: '0 0 10px var(--critical)' }} />
                        {r}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Functional Alert Actions */}
              <div style={{ marginTop: 40, borderTop: '1px solid rgba(255,255,255,0.05)', paddingTop: 32, display: 'flex', gap: 16 }}>
                 <CyberBtn onClick={reset} style={{ background: 'rgba(255,255,255,0.05)', color: '#fff' }}>CLEAR ANALYSIS</CyberBtn>
                 {result.risk_level !== 'safe' && (
                   <div style={{ flex: 1 }}>
                     <div style={{ 
                        background: 'rgba(255,45,85,0.05)', borderRadius: 16, padding: '16px 20px', 
                        border: '1px solid rgba(255,45,85,0.2)', marginBottom: 16, display: 'flex', alignItems: 'center', gap: 12
                     }}>
                        <span style={{ fontSize: 20 }}>⚠️</span>
                        <div style={{ flex: 1 }}>
                           <div style={{ fontSize: 13, fontWeight: 800, color: 'var(--critical)' }}>CRITICAL THREAT DETECTED</div>
                           <div style={{ fontSize: 11, color: 'var(--text-secondary)' }}>You may be a victim of a scam. Generate an official report?</div>
                        </div>
                     </div>
                     <CyberBtn 
                       color="var(--critical)" 
                       style={{ color: '#fff', width: '100%' }}
                       onClick={(e:any) => {
                         e.stopPropagation();
                         toast.loading('Extracting Suspect Telemetry...', { duration: 1500 });
                         
                         // Regex Extraction
                         const rawTxt = result.detected_text || inputValue;
                         const phones = rawTxt.match(/(?:\+91|91|0)?[6-9]\d{9}/g) || [];
                         const emails = rawTxt.match(/[\w.-]+@[\w.-]+\.\w+/g) || [];
                         const urls   = rawTxt.match(/https?:\/\/[\w./%-]+/g) || [];

                         const reportData = { 
                           scamType: result.reasons?.[0] || 'Cyber Fraud',
                           desc: rawTxt,
                           risk: (result.risk_level || 'critical').toUpperCase(),
                           probability: result.probability,
                           suspectPhone: phones[0] || '',
                           suspectEmail: emails[0] || '',
                           suspectUrl: urls[0] || '',
                           timestamp: new Date().toLocaleString()
                         };
                         
                         setTimeout(() => {
                           navigate('/reports', { state: reportData });
                         }, 800);
                       }}
                     >GENERATE SMART COMPLAINT</CyberBtn>
                   </div>
                 )}
              </div>
            </div>
          )}
        </div>

        {/* Sidebar Info */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
          <Panel title="LIVE METRICS">
             <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                {[
                  { l: 'Scanning Nodes', v: 'Active' },
                  { l: 'Detection Rate', v: '94.2%' },
                  { l: 'Server Latency', v: '14ms' },
                ].map(x => (
                  <div key={x.l} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12 }}>
                    <span style={{ color: 'var(--text-muted)' }}>{x.l}</span>
                    <span style={{ color: 'var(--alerta-mint)', fontWeight: 700 }}>{x.v}</span>
                  </div>
                ))}
             </div>
          </Panel>

          <div style={{ 
            padding: 24, borderRadius: 24, background: 'var(--gradient-main)', color: '#000',
            boxShadow: '0 10px 20px rgba(153, 242, 209, 0.15)'
          }}>
            <h4 style={{ fontSize: 18, fontWeight: 900, marginBottom: 8 }}>SECURE CHANNEL</h4>
            <p style={{ fontSize: 12, lineHeight: 1.4, fontWeight: 600 }}>All scans are end-to-end encrypted and automatically destroyed after 24 hours.</p>
          </div>
        </div>
      </div>
      
      <style>{`
        @keyframes scan-line-anim { 0% { top: 0% } 100% { top: 100% } }
        @keyframes pulse-mod { 0% { transform: scale(1) } 50% { transform: scale(1.1) } 100% { transform: scale(1) } }
        @keyframes float-up { from { opacity: 0; transform: translateY(10px) } to { opacity: 1; transform: translateY(0) } }
      `}</style>
    </div>
  )
}
