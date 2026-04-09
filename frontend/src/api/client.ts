import axios from 'axios'
import toast from 'react-hot-toast'

export const API_BASE = import.meta.env.VITE_API_URL || ''

export const api = axios.create({
  baseURL: API_BASE,
  timeout: 30000,
})

api.interceptors.request.use(cfg => {
  const token = localStorage.getItem('nw_token')
  if (token) cfg.headers.Authorization = `Bearer ${token}`
  return cfg
})

api.interceptors.response.use(
  r => r,
  err => {
    const isLoginCall = err.config?.url?.includes('/auth/login')
    if (err.response?.status === 401 && !isLoginCall) {
      localStorage.removeItem('nw_token')
      window.location.href = '/login'
    } else if (err.response?.status >= 500) {
      toast.error('Server error — check API logs')
    }
    return Promise.reject(err)
  }
)

// WebSocket factory
export const wsConnect = (path: string, onMessage: (d: any) => void) => {
  // Use port 8000 directly for WebSockets to bypass proxy issues
  const url = `ws://${window.location.hostname}:8000${path}`
  const token = localStorage.getItem('nw_token')
  const ws = new WebSocket(`${url}?token=${token}`)
  ws.onmessage = e => { try { onMessage(JSON.parse(e.data)) } catch {} }
  ws.onopen = () => console.log('WS connected', path)
  ws.onerror = () => console.error('WS error', path)
  return ws
}
