import React from 'react'
import ReactDOM from 'react-dom/client'
import { Toaster } from 'react-hot-toast'
import App from './App'

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App/>
    <Toaster
      position="top-right"
      toastOptions={{
        style: {
          background:   'rgba(6,18,40,0.92)',
          backdropFilter:'blur(20px)',
          color:        '#E8F4FF',
          border:       '1px solid rgba(0,212,255,0.22)',
          borderRadius: '8px',
          fontFamily:   "'Share Tech Mono', monospace",
          fontSize:     '11px',
          letterSpacing:'1px',
          boxShadow:    '0 8px 32px rgba(0,0,0,0.7), 0 0 0 1px rgba(0,212,255,0.06)',
        },
        success: { iconTheme:{ primary:'#30D158', secondary:'#020818' } },
        error:   { iconTheme:{ primary:'#FF2D55', secondary:'#020818' } },
      }}
    />
  </React.StrictMode>
)
