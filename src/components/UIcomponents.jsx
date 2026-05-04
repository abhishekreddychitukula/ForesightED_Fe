// Shared UI components

export function BandBadge({ band }) {
  const labels = { weak: 'Weak Signal', moderate: 'Moderate', strong: 'Strong Signal', trend: 'Emerging Trend' }
  return <span className={`band band-${band}`}>{labels[band] || band}</span>
}

export function Tag({ label, driver }) {
  const cls = driver ? `tag tag-${label}` : 'tag'
  return <span className={cls}>{label}</span>
}

export function ScoreBar({ value, max, color = '#4f8ef7' }) {
  const pct = Math.min(100, (value / max) * 100)
  return (
    <div className="dim-bar-wrap">
      <div className="dim-bar" style={{ width: `${pct}%`, background: color }} />
    </div>
  )
}

export function ScoreDims({ dims }) {
  const dimConfig = [
    { key: 'source_credibility', label: 'Source Credibility', max: 2.0, color: '#4f8ef7' },
    { key: 'frequency', label: 'Frequency / Recurrence', max: 2.0, color: '#4f8ef7' },
    { key: 'geographic_spread', label: 'Geographic Spread', max: 2.0, color: '#4f8ef7' },
    { key: 'actor_significance', label: 'Actor Significance', max: 1.5, color: '#e89a20' },
    { key: 'momentum', label: 'Momentum / Velocity', max: 1.0, color: '#e89a20' },
    { key: 'cross_domain_resonance', label: 'Cross-Domain Resonance', max: 1.0, color: '#e89a20' },
    { key: 'novelty', label: 'Novelty', max: 0.5, color: '#b0aaff' },
  ]
  return (
    <div>
      {dimConfig.map(d => (
        <div className="dim-row" key={d.key}>
          <span className="dim-name">{d.label}</span>
          <ScoreBar value={dims?.[d.key] || 0} max={d.max} color={d.color} />
          <span className="dim-val">{(dims?.[d.key] || 0).toFixed(1)}<span style={{ color: 'var(--text3)', fontSize: 10 }}>/{d.max}</span></span>
        </div>
      ))}
    </div>
  )
}

export function SignalCard({ signal, onClick, compact }) {
  return (
    <div className="signal-card" onClick={onClick}>
      <div className="signal-title">{signal.title}</div>
      {!compact && <div className="signal-summary">{signal.summary}</div>}
      <div className="signal-meta">
        <BandBadge band={signal.band} />
        <span style={{ fontSize: 13, fontWeight: 600, color: getBandColor(signal.band) }}>
          {signal.score_total?.toFixed(1)}
        </span>
        {(signal.pestle_drivers || []).slice(0, 3).map(d => (
          <Tag key={d} label={d} driver />
        ))}
        {(signal.geo_tags || []).slice(0, 2).map(g => (
          <span key={g} style={{ fontSize: 11, color: 'var(--text3)' }}>🌍 {g}</span>
        ))}
        {signal.created_at && (
          <span style={{ fontSize: 11, color: 'var(--text3)', marginLeft: 'auto' }}>
            {formatDate(signal.created_at)}
          </span>
        )}
      </div>
    </div>
  )
}

export function Spinner() {
  return (
    <div style={{ display: 'flex', justifyContent: 'center', padding: 40 }}>
      <div style={{
        width: 28, height: 28, border: '2px solid var(--border)',
        borderTop: '2px solid var(--accent)', borderRadius: '50%',
        animation: 'spin .7s linear infinite'
      }} />
      <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
    </div>
  )
}

export function EmptyState({ icon, message }) {
  return (
    <div className="empty-state">
      <div style={{ fontSize: 36, marginBottom: 12 }}>{icon || '📭'}</div>
      <p>{message}</p>
    </div>
  )
}

export function Notification({ notifications }) {
  return (
    <div style={{ position: 'fixed', top: 16, right: 16, zIndex: 9999, display: 'flex', flexDirection: 'column', gap: 8 }}>
      {notifications.map(n => (
        <div key={n.id} className={`alert alert-${n.type === 'error' ? 'error' : 'success'}`}
          style={{ minWidth: 240, boxShadow: '0 4px 20px rgba(0,0,0,.4)' }}>
          {n.msg}
        </div>
      ))}
    </div>
  )
}

// Helpers
export function getBandColor(band) {
  return { weak: '#e24b4a', moderate: '#e89a20', strong: '#5b9cf6', trend: '#1DB899' }[band] || '#888'
}

export function formatDate(d) {
  if (!d) return ''
  const date = new Date(d)
  const now = new Date()
  const diff = now - date
  if (diff < 3600000) return `${Math.floor(diff / 60000)}m ago`
  if (diff < 86400000) return `${Math.floor(diff / 3600000)}h ago`
  return date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })
}