import { Link, useLocation } from 'react-router-dom'
import { useStore } from '../store'

const NAV = [
  { section: 'Intelligence', items: [
    { path: '/', label: 'Dashboard', icon: '📊' },
    { path: '/signals', label: 'Signal Stream', icon: '📡' },
    { path: '/search', label: 'Search', icon: '🔍' },
    { path: '/clusters', label: 'Clusters', icon: '🌐' },
  ]},
  { section: 'Curation', items: [
    { path: '/inbox', label: 'Curator Inbox', icon: '📥', badge: 'inbox' },
    { path: '/sources', label: 'Sources', icon: '🗂️' },
    { path: '/pipeline', label: 'Pipeline', icon: '⚙️' },
  ]},
]

export default function Sidebar({ inboxCount }) {
  const loc = useLocation()
  const { user, logout } = useStore()
  const canCurate = user?.role === 'admin' || user?.role === 'curator'

  return (
    <div className="sidebar">
      <div className="logo">
        <h1>MINT</h1>
        <p>Education Signal Platform</p>
      </div>

      {NAV.map(({ section, items }) => (
        <div className="nav-section" key={section}>
          <span className="nav-label">{section}</span>
          {items.map(item => {
            // Hide curator items for non-curators
            if ((item.path === '/inbox' || item.path === '/pipeline') && !canCurate) return null
            const active = loc.pathname === item.path || (item.path !== '/' && loc.pathname.startsWith(item.path))
            return (
              <Link key={item.path} to={item.path} className={`nav-item ${active ? 'active' : ''}`}>
                <span>{item.icon}</span>
                <span>{item.label}</span>
                {item.badge === 'inbox' && inboxCount > 0 && (
                  <span className="nav-badge red">{inboxCount}</span>
                )}
              </Link>
            )
          })}
        </div>
      ))}

      <div className="sidebar-user">
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <div className="user-avatar">{user?.username?.[0]?.toUpperCase()}</div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontSize: 12, fontWeight: 500, color: 'var(--text)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{user?.username}</div>
            <div style={{ fontSize: 11, color: 'var(--text3)' }}>{user?.role}</div>
          </div>
          <button onClick={logout} className="btn btn-secondary btn-sm" style={{ padding: '3px 8px' }} title="Logout">↩</button>
        </div>
      </div>
    </div>
  )
}