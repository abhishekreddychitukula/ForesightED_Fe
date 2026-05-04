import { create } from 'zustand'

export const useStore = create((set, get) => ({
  // Auth
  user: JSON.parse(localStorage.getItem('mint_user') || 'null'),
  token: localStorage.getItem('mint_token') || null,
  setAuth: (user, token) => {
    localStorage.setItem('mint_token', token)
    localStorage.setItem('mint_user', JSON.stringify(user))
    set({ user, token })
  },
  logout: () => {
    localStorage.removeItem('mint_token')
    localStorage.removeItem('mint_user')
    set({ user: null, token: null })
  },

  // Dashboard stats
  stats: null,
  setStats: (stats) => set({ stats }),

  // Signals
  signals: [],
  setSignals: (signals) => set({ signals }),

  // Inbox
  inbox: [],
  setInbox: (inbox) => set({ inbox }),

  // Filters
  filters: { band: '', sector: '', driver: '', country: '' },
  setFilter: (key, val) => set(s => ({ filters: { ...s.filters, [key]: val } })),
  resetFilters: () => set({ filters: { band: '', sector: '', driver: '', country: '' } }),

  // Search
  searchResults: [],
  searchQuery: '',
  setSearchResults: (results, query) => set({ searchResults: results, searchQuery: query }),

  // Clusters
  clusters: [],
  setClusters: (clusters) => set({ clusters }),

  // Sources
  sources: [],
  setSources: (sources) => set({ sources }),

  // Pipeline status
  pipelineStatus: null,
  setPipelineStatus: (s) => set({ pipelineStatus: s }),

  // Notifications
  notifications: [],
  addNotification: (msg, type = 'success') => {
    const id = Date.now()
    set(s => ({ notifications: [...s.notifications, { id, msg, type }] }))
    setTimeout(() => set(s => ({ notifications: s.notifications.filter(n => n.id !== id) })), 3500)
  },
}))