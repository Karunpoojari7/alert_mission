import { create } from 'zustand'
import { api } from '../api/client'

// ── Auth Store ────────────────────────────────────────────────────────────────
interface AuthState {
  user: any; token: string | null; loading: boolean
  login: (email: string, pw: string) => Promise<void>
  googleLogin: (credential: string) => Promise<void>
  bypassLogin: () => void
  logout: () => void
  init: () => Promise<void>
}
export const useAuth = create<AuthState>((set) => ({
  user: null, token: localStorage.getItem('nw_token'), loading: true,
  login: async (email, pw) => {
    const { data } = await api.post('/api/auth/login', { email, password: pw })
    localStorage.setItem('nw_token', data.access_token)
    set({ token: data.access_token, user: data.user })
  },
  googleLogin: async (credential) => {
    const { data } = await api.post('/api/auth/google', { credential })
    localStorage.setItem('nw_token', data.access_token)
    set({ token: data.access_token, user: data.user })
  },
  bypassLogin: () => {
    const devUser = { id: 0, name: 'DEV OPERATOR', email: 'dev@netwatch.ai', role: 'admin' }
    localStorage.setItem('nw_token', 'dev_bypass_token')
    set({ token: 'dev_bypass_token', user: devUser })
  },
  logout: () => { localStorage.removeItem('nw_token'); set({ user: null, token: null }) },
  init: async () => {
    const token = localStorage.getItem('nw_token')
    if (!token) { set({ loading: false }); return }
    
    // Support Offline/Dev Bypass
    if (token === 'dev_bypass_token') {
      const devUser = { id: 0, name: 'DEV OPERATOR', email: 'dev@netwatch.ai', role: 'admin' }
      set({ user: devUser, loading: false })
      return
    }

    try {
      const { data } = await api.get('/api/auth/me')
      set({ user: data, loading: false })
    } catch { localStorage.removeItem('nw_token'); set({ user: null, token: null, loading: false }) }
  },
}))

// ── Dashboard Store ───────────────────────────────────────────────────────────
interface DashState { stats: any; traffic: any[]; alerts: any[]; loading: boolean; load: () => Promise<void> }
export const useDash = create<DashState>((set) => ({
  stats: null, traffic: [], alerts: [], loading: false,
  load: async () => {
    set({ loading: true })
    try {
      const [s, t, a] = await Promise.all([
        api.get('/api/admin/stats'),
        api.get('/api/traffic/history?minutes=60'),
        api.get('/api/alerts?limit=10&resolved=false'),
      ])
      set({ stats: s.data, traffic: t.data.samples || [], alerts: a.data.alerts || [] })
    } finally { set({ loading: false }) }
  },
}))

// ── Devices Store ─────────────────────────────────────────────────────────────
interface DevState { devices: any[]; loading: boolean; load: () => Promise<void> }
export const useDevices = create<DevState>((set) => ({
  devices: [], loading: false,
  load: async () => {
    set({ loading: true })
    try { const { data } = await api.get('/api/devices?limit=200'); set({ devices: data.devices || [] }) }
    finally { set({ loading: false }) }
  },
}))

// ── Alerts Store ──────────────────────────────────────────────────────────────
interface AlertsState { alerts: any[]; total: number; loading: boolean; load: (p?: any) => Promise<void> }
export const useAlerts = create<AlertsState>((set) => ({
  alerts: [], total: 0, loading: false,
  load: async (params = {}) => {
    set({ loading: true })
    try {
      const { data } = await api.get('/api/alerts', { params: { limit: 50, ...params } })
      set({ alerts: data.alerts || [], total: data.total || 0 })
    } finally { set({ loading: false }) }
  },
}))

// ── Live Store (WebSocket) ────────────────────────────────────────────────────
interface LiveState { connected: boolean; events: any[]; setConnected: (b: boolean) => void; addEvent: (e: any) => void }
export const useLive = create<LiveState>((set) => ({
  connected: false, events: [],
  setConnected: (connected) => set({ connected }),
  addEvent: (event) => set(s => ({ events: [event, ...s.events].slice(0, 200) })),
}))
