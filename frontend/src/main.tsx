import React from 'react'
import ReactDOM from 'react-dom/client'
import { Toaster } from 'react-hot-toast'
import App from './App'

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
    <Toaster
      position="top-right"
      toastOptions={{
        style: {
          background: '#0d1829',
          color: '#e8f4ff',
          border: '1px solid rgba(0,245,255,0.2)',
          fontFamily: "'Share Tech Mono', monospace",
          fontSize: '12px',
        },
        success: { iconTheme: { primary: '#00ff88', secondary: '#020409' } },
        error:   { iconTheme: { primary: '#ff3355', secondary: '#020409' } },
      }}
    />
  </React.StrictMode>
)
