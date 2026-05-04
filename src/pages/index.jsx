import { useState, useEffect, useCallback } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { RadarChart, Radar, PolarGrid, PolarAngleAxis, ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip, BarChart, Bar, Cell } from 'recharts'
import api from '../api'
import { useStore } from '../store'
import { BandBadge, Tag, SignalCard, ScoreDims, Spinner, EmptyState, getBandColor, formatDate } from '../components/UIComponents'
import Sidebar from '../components/Sidebar'

// ══════════════════════════════════════════════════════
// DASHBOARD PAGE
// ══════════════════════════════════════════════════════
export function DashboardPage() {
  const [stats, setStats] = useState(null)
  const [radar, setRadar] = useState([])
  const [recentSignals, setRecentSignals] = useState([])
  const [loading, setLoading] = useState(true)
  const navigate = useNavigate()

  useEffect(() => {
    Promise.all([
      api.get('/dashboard/stats'),
      api.get('/dashboard/radar'),
      api.get('/dashboard/signal-stream?limit=5')
    ]).then(([s, r, sig]) => {
      setStats(s.data)
      setRadar(r.data.radar || [])
      setRecentSignals(sig.data.signals || [])
    }).finally(() => setLoading(false))
  }, [])

  if (loading) return <div className="page"><Spinner /></div>

  const bandData = stats ? [
    { name: 'Weak', value: stats.band_distribution?.weak || 0, color: '#e24b4a' },
    { name: 'Moderate', value: stats.band_distribution?.moderate || 0, color: '#e89a20' },
    { name: 'Strong', value: stats.band_distribution?.strong || 0, color: '#5b9cf6' },
    { name: 'Trend', value: stats.band_distribution?.trend || 0, color: '#1DB899' },
  ] : []

  return (
    <div className="page">
      <div className="page-header">
        <div className="page-title">Intelligence Dashboard</div>
        <div className="page-sub">Real-time education signal intelligence — India & Global</div>
      </div>

      {/* Stats Row */}
      <div className="g4" style={{ marginBottom: 16 }}>
        {[
          { val: stats?.total_signals || 0, lbl: 'Published Signals', sub: `${stats?.recent_7d || 0} this week` },
          { val: stats?.inbox_count || 0, lbl: 'Awaiting Curation', sub: 'in curator inbox', color: stats?.inbox_count > 0 ? '#e89a20' : undefined },
          { val: stats?.active_sources || 0, lbl: 'Active Sources', sub: `${stats?.raw_pending || 0} items pending` },
          { val: stats?.avg_score?.toFixed(1) || '0.0', lbl: 'Avg Signal Score', sub: `${stats?.clusters_count || 0} clusters detected` },
        ].map((s, i) => (
          <div className="card" key={i}>
            <div className="stat-val" style={s.color ? { color: s.color } : {}}>{s.val}</div>
            <div className="stat-lbl">{s.lbl}</div>
            <div className="stat-sub">{s.sub}</div>
          </div>
        ))}
      </div>

      <div className="g2" style={{ marginBottom: 16 }}>
        {/* PESTLE Radar */}
        <div className="card">
          <span className="section-label">Signal Radar — PESTLE+ Distribution</span>
          <ResponsiveContainer width="100%" height={220}>
            <RadarChart data={radar}>
              <PolarGrid stroke="#2a3245" />
              <PolarAngleAxis dataKey="label" tick={{ fontSize: 11, fill: '#8b93a8' }} />
              <Radar name="Count" dataKey="count" stroke="#4f8ef7" fill="#4f8ef7" fillOpacity={0.25} />
              <Radar name="Avg Score" dataKey="avg_score" stroke="#1DB899" fill="#1DB899" fillOpacity={0.15} />
            </RadarChart>
          </ResponsiveContainer>
          <div style={{ display: 'flex', gap: 12, justifyContent: 'center', marginTop: 4 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 11, color: 'var(--text3)' }}>
              <div style={{ width: 8, height: 8, borderRadius: '50%', background: '#4f8ef7' }} /> Signal Count
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 11, color: 'var(--text3)' }}>
              <div style={{ width: 8, height: 8, borderRadius: '50%', background: '#1DB899' }} /> Avg Score
            </div>
          </div>
        </div>

        {/* Band Distribution */}
        <div className="card">
          <span className="section-label">Classification Band Distribution</span>
          <ResponsiveContainer width="100%" height={180}>
            <BarChart data={bandData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#8b93a8' }} />
              <YAxis tick={{ fontSize: 11, fill: '#8b93a8' }} />
              <Tooltip contentStyle={{ background: '#1e2535', border: '1px solid #2a3245', borderRadius: 8, fontSize: 12 }} />
              <Bar dataKey="value" radius={[4, 4, 0, 0]}>
                {bandData.map((entry, i) => <Cell key={i} fill={entry.color} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>

          <div className="divider" />
          <span className="section-label">Top Geographies</span>
          {stats?.geo_distribution && Object.entries(stats.geo_distribution)
            .sort((a, b) => b[1] - a[1]).slice(0, 5).map(([cc, count]) => (
              <div key={cc} style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
                <span style={{ fontSize: 12, color: 'var(--text2)', minWidth: 30 }}>🌍 {cc}</span>
                <div style={{ flex: 1, background: 'var(--bg3)', borderRadius: 3, height: 5 }}>
                  <div style={{ width: `${(count / Math.max(...Object.values(stats.geo_distribution))) * 100}%`, height: 5, background: '#4f8ef7', borderRadius: 3 }} />
                </div>
                <span style={{ fontSize: 11, color: 'var(--text3)', minWidth: 20 }}>{count}</span>
              </div>
            ))}
        </div>
      </div>

      {/* Recent signals */}
      <div className="card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
          <span className="section-label" style={{ margin: 0 }}>Latest Signals</span>
          <button className="btn btn-secondary btn-sm" onClick={() => navigate('/signals')}>View all →</button>
        </div>
        {recentSignals.map(s => (
          <SignalCard key={s.id} signal={s} onClick={() => navigate(`/signals/${s.id}`)} compact />
        ))}
        {recentSignals.length === 0 && <EmptyState icon="📡" message="No signals published yet. Run ingestion to get started." />}
      </div>
    </div>
  )
}

// ══════════════════════════════════════════════════════
// SIGNAL STREAM PAGE
// ══════════════════════════════════════════════════════
export function SignalStreamPage() {
  const [signals, setSignals] = useState([])
  const [loading, setLoading] = useState(true)
  const [total, setTotal] = useState(0)
  const { filters, setFilter } = useStore()
  const navigate = useNavigate()

  const load = useCallback(() => {
    setLoading(true)
    const params = new URLSearchParams()
    if (filters.band) params.set('band', filters.band)
    if (filters.sector) params.set('sector', filters.sector)
    if (filters.driver) params.set('driver', filters.driver)
    if (filters.country) params.set('country', filters.country)
    params.set('limit', '50')
    api.get(`/signals?${params}`).then(r => {
      setSignals(r.data.signals || [])
      setTotal(r.data.total || 0)
    }).finally(() => setLoading(false))
  }, [filters])

  useEffect(() => { load() }, [load])

  return (
    <div className="page">
      <div className="page-header">
        <div className="page-title">Signal Stream</div>
        <div className="page-sub">{total} approved signals — live intelligence feed</div>
      </div>

      {/* Filters */}
      <div className="filter-bar">
        <select className="filter-select" value={filters.band} onChange={e => setFilter('band', e.target.value)}>
          <option value="">All bands</option>
          <option value="weak">Weak (0–3.0)</option>
          <option value="moderate">Moderate (3.1–5.5)</option>
          <option value="strong">Strong (5.6–7.5)</option>
          <option value="trend">Emerging Trend (7.6+)</option>
        </select>
        <select className="filter-select" value={filters.sector} onChange={e => setFilter('sector', e.target.value)}>
          <option value="">All sectors</option>
          <option value="higher_ed">Higher Education</option>
          <option value="k12">K-12</option>
          <option value="edtech">EdTech</option>
          <option value="tvet">TVET</option>
          <option value="non_formal">Non-formal</option>
        </select>
        <select className="filter-select" value={filters.driver} onChange={e => setFilter('driver', e.target.value)}>
          <option value="">All PESTLE+ drivers</option>
          {['tech','demographic','economic','political','social','environmental','geopolitical','ethical'].map(d =>
            <option key={d} value={d}>{d.charAt(0).toUpperCase()+d.slice(1)}</option>
          )}
        </select>
        <select className="filter-select" value={filters.country} onChange={e => setFilter('country', e.target.value)}>
          <option value="">All countries</option>
          {['IN','US','GB','BR','DE','AU','CA','SG'].map(c => <option key={c} value={c}>{c}</option>)}
        </select>
        {(filters.band || filters.sector || filters.driver || filters.country) && (
          <button className="btn btn-secondary btn-sm" onClick={() => useStore.getState().resetFilters()}>Clear filters</button>
        )}
      </div>

      {loading ? <Spinner /> : (
        <>
          {signals.length === 0
            ? <EmptyState icon="📡" message="No signals match your filters." />
            : signals.map(s => (
                <SignalCard key={s.id} signal={s} onClick={() => navigate(`/signals/${s.id}`)} />
              ))
          }
        </>
      )}
    </div>
  )
}

// ══════════════════════════════════════════════════════
// SIGNAL DETAIL PAGE
// ══════════════════════════════════════════════════════
export function SignalDetailPage() {
  const { id } = useParams()
  const [signal, setSignal] = useState(null)
  const [loading, setLoading] = useState(true)
  const navigate = useNavigate()
  const { user, addNotification } = useStore()
  const canCurate = user?.role === 'admin' || user?.role === 'curator'

  useEffect(() => {
    api.get(`/signals/${id}`).then(r => setSignal(r.data)).finally(() => setLoading(false))
  }, [id])

  const approve = async () => {
    await api.post(`/signals/${id}/approve`, { so_what: signal.so_what_draft })
    addNotification('Signal approved ✓')
    setSignal(s => ({ ...s, status: 'approved' }))
  }

  const reject = async () => {
    await api.post(`/signals/${id}/reject?reason=Not+relevant`)
    addNotification('Signal rejected', 'error')
    navigate(-1)
  }

  if (loading) return <div className="page"><Spinner /></div>
  if (!signal) return <div className="page"><EmptyState message="Signal not found" /></div>

  return (
    <div className="page">
      <button className="btn btn-secondary btn-sm" style={{ marginBottom: 16 }} onClick={() => navigate(-1)}>← Back</button>

      <div className="g2">
        {/* Left: Signal content */}
        <div>
          <div className="card" style={{ marginBottom: 12 }}>
            <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 12, marginBottom: 10 }}>
              <h2 style={{ fontSize: 16, fontWeight: 600, lineHeight: 1.4, flex: 1 }}>{signal.title}</h2>
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 4 }}>
                <span style={{ fontSize: 28, fontWeight: 700, color: getBandColor(signal.band) }}>
                  {signal.score_total?.toFixed(1)}
                </span>
                <BandBadge band={signal.band} />
              </div>
            </div>

            <p style={{ fontSize: 13, color: 'var(--text2)', lineHeight: 1.65, marginBottom: 12 }}>{signal.summary}</p>

            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 12 }}>
              {(signal.pestle_drivers || []).map(d => <Tag key={d} label={d} driver />)}
              {(signal.sub_sectors || []).map(s => <Tag key={s} label={s} />)}
              {(signal.geo_tags || []).map(g => <span key={g} className="tag">🌍 {g}</span>)}
            </div>

            {signal.so_what && (
              <div style={{ background: 'rgba(15,110,86,.1)', border: '1px solid rgba(15,110,86,.25)', borderRadius: 8, padding: 12, marginBottom: 12 }}>
                <div style={{ fontSize: 11, fontWeight: 600, color: '#1DB899', textTransform: 'uppercase', letterSpacing: '.06em', marginBottom: 6 }}>So what?</div>
                <p style={{ fontSize: 13, color: 'var(--text)', lineHeight: 1.6 }}>{signal.so_what}</p>
              </div>
            )}

            {signal.so_what_draft && !signal.so_what && (
              <div style={{ background: 'rgba(79,142,247,.08)', border: '1px solid rgba(79,142,247,.2)', borderRadius: 8, padding: 12, marginBottom: 12 }}>
                <div style={{ fontSize: 11, fontWeight: 600, color: '#4f8ef7', marginBottom: 6 }}>AI Draft — "So what?"</div>
                <p style={{ fontSize: 13, color: 'var(--text2)', lineHeight: 1.6 }}>{signal.so_what_draft}</p>
              </div>
            )}

            {signal.novelty_note && (
              <div style={{ fontSize: 12, color: 'var(--text3)', borderTop: '1px solid var(--border)', paddingTop: 10 }}>
                <strong style={{ color: '#b0aaff' }}>Novelty: </strong>{signal.novelty_note}
              </div>
            )}
          </div>

          {/* Sources */}
          {(signal.source_urls || []).length > 0 && (
            <div className="card" style={{ marginBottom: 12 }}>
              <span className="section-label">Sources</span>
              {signal.source_urls.map(url => (
                <div key={url} style={{ marginBottom: 6 }}>
                  <a href={url} target="_blank" rel="noreferrer"
                    style={{ fontSize: 12, color: 'var(--accent)', wordBreak: 'break-all' }}>
                    {url}
                  </a>
                </div>
              ))}
            </div>
          )}

          {/* Related signals */}
          {(signal.related_signals || []).length > 0 && (
            <div className="card">
              <span className="section-label">Related Signals</span>
              {signal.related_signals.map(r => (
                <SignalCard key={r.id} signal={r} compact onClick={() => navigate(`/signals/${r.id}`)} />
              ))}
            </div>
          )}
        </div>

        {/* Right: Score breakdown + actions */}
        <div>
          <div className="card" style={{ marginBottom: 12 }}>
            <span className="section-label">7-Dimension Score Breakdown</span>
            <ScoreDims dims={signal.score_dims} />
            <div className="divider" />
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13 }}>
              <span style={{ color: 'var(--text2)' }}>Total score</span>
              <strong style={{ color: getBandColor(signal.band) }}>{signal.score_total?.toFixed(2)} / 10</strong>
            </div>
          </div>

          {/* Score history */}
          {(signal.score_history || []).length > 1 && (
            <div className="card" style={{ marginBottom: 12 }}>
              <span className="section-label">Score History</span>
              <ResponsiveContainer width="100%" height={120}>
                <LineChart data={signal.score_history}>
                  <XAxis dataKey="trigger" tick={{ fontSize: 10, fill: '#4a5268' }} />
                  <YAxis domain={[0, 10]} tick={{ fontSize: 10, fill: '#4a5268' }} />
                  <Tooltip contentStyle={{ background: '#1e2535', border: '1px solid #2a3245', fontSize: 11, borderRadius: 6 }} />
                  <Line type="monotone" dataKey="score" stroke="#4f8ef7" dot={{ fill: '#4f8ef7', r: 3 }} strokeWidth={2} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          )}

          {/* Curator actions */}
          {canCurate && signal.status === 'inbox' && (
            <div className="card">
              <span className="section-label">Curator Actions</span>
              <div style={{ display: 'flex', gap: 8, marginTop: 4 }}>
                <button className="btn btn-success" style={{ flex: 1 }} onClick={approve}>✓ Approve</button>
                <button className="btn btn-danger" style={{ flex: 1 }} onClick={reject}>✕ Reject</button>
              </div>
            </div>
          )}

          {/* Status */}
          <div className="card" style={{ marginTop: 12 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, color: 'var(--text2)' }}>
              <span>Status</span>
              <span className={`status-pill status-${signal.status}`}>{signal.status}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, color: 'var(--text2)', marginTop: 6 }}>
              <span>Type</span><span>{signal.signal_type || '—'}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, color: 'var(--text2)', marginTop: 6 }}>
              <span>Created</span><span>{formatDate(signal.created_at)}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

// ══════════════════════════════════════════════════════
// CURATOR INBOX PAGE
// ══════════════════════════════════════════════════════
export function InboxPage() {
  const [signals, setSignals] = useState([])
  const [loading, setLoading] = useState(true)
  const [selected, setSelected] = useState(null)
  const [soWhat, setSoWhat] = useState('')
  const { addNotification } = useStore()
  const navigate = useNavigate()

  const load = () => {
    setLoading(true)
    api.get('/signals/inbox?limit=30').then(r => {
      setSignals(r.data)
    }).finally(() => setLoading(false))
  }

  useEffect(() => { load() }, [])

  const select = (sig) => {
    setSelected(sig)
    setSoWhat(sig.so_what_draft || '')
  }

  const approve = async (sig) => {
    await api.post(`/signals/${sig.id}/approve`, { so_what: soWhat })
    addNotification(`✓ "${sig.title?.slice(0,40)}..." approved`)
    setSignals(s => s.filter(x => x.id !== sig.id))
    setSelected(null)
  }

  const reject = async (sig) => {
    await api.post(`/signals/${sig.id}/reject?reason=Not+relevant`)
    addNotification('Signal rejected', 'error')
    setSignals(s => s.filter(x => x.id !== sig.id))
    setSelected(null)
  }

  return (
    <div className="page">
      <div className="page-header">
        <div className="page-title">Curator Inbox</div>
        <div className="page-sub">{signals.length} signals awaiting review</div>
      </div>

      {loading ? <Spinner /> : (
        <div style={{ display: 'flex', gap: 16 }}>
          {/* Signal list */}
          <div style={{ width: 340, flexShrink: 0 }}>
            {signals.length === 0
              ? <EmptyState icon="✅" message="Inbox is empty — all signals reviewed!" />
              : signals.map(s => (
                  <div key={s.id}
                    className={`signal-card ${selected?.id === s.id ? 'active' : ''}`}
                    onClick={() => select(s)}
                    style={{ borderLeft: `3px solid ${getBandColor(s.band)}` }}>
                    <div className="signal-title" style={{ fontSize: 13, marginBottom: 4 }}>{s.title}</div>
                    <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                      <BandBadge band={s.band} />
                      <span style={{ fontSize: 12, fontWeight: 600, color: getBandColor(s.band) }}>{s.score_total?.toFixed(1)}</span>
                    </div>
                  </div>
                ))
            }
          </div>

          {/* Review panel */}
          {selected && (
            <div style={{ flex: 1 }}>
              <div className="card" style={{ marginBottom: 12 }}>
                <h3 style={{ fontSize: 15, fontWeight: 600, marginBottom: 8 }}>{selected.title}</h3>
                <p style={{ fontSize: 13, color: 'var(--text2)', lineHeight: 1.6, marginBottom: 10 }}>{selected.summary}</p>
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 10 }}>
                  {(selected.pestle_drivers || []).map(d => <Tag key={d} label={d} driver />)}
                  {(selected.geo_tags || []).map(g => <span key={g} className="tag">🌍 {g}</span>)}
                </div>
                <button className="btn btn-secondary btn-sm" onClick={() => navigate(`/signals/${selected.id}`)}>
                  View full signal →
                </button>
              </div>

              <div className="card" style={{ marginBottom: 12 }}>
                <span className="section-label">7-Dimension Score</span>
                <ScoreDims dims={selected.score_dims} />
                <div className="divider" />
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13 }}>
                  <span style={{ color: 'var(--text2)' }}>Total</span>
                  <strong style={{ color: getBandColor(selected.band) }}>{selected.score_total?.toFixed(2)} / 10</strong>
                </div>
              </div>

              <div className="card" style={{ marginBottom: 12 }}>
                <span className="section-label">Edit "So what?" interpretation</span>
                <textarea
                  value={soWhat}
                  onChange={e => setSoWhat(e.target.value)}
                  rows={4}
                  placeholder="What should institutions do about this signal? Be specific and actionable..."
                  style={{ marginTop: 4 }}
                />
                {selected.so_what_draft && (
                  <div style={{ fontSize: 11, color: 'var(--text3)', marginTop: 6 }}>
                    AI draft pre-filled above. Edit or accept as-is.
                  </div>
                )}
              </div>

              <div style={{ display: 'flex', gap: 10 }}>
                <button className="btn btn-success" style={{ flex: 1 }} onClick={() => approve(selected)}>
                  ✓ Approve Signal
                </button>
                <button className="btn btn-danger" style={{ flex: 1 }} onClick={() => reject(selected)}>
                  ✕ Reject
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

// ══════════════════════════════════════════════════════
// SEMANTIC SEARCH PAGE
// ══════════════════════════════════════════════════════
export function SearchPage() {
  const [query, setQuery] = useState('')
  const [results, setResults] = useState([])
  const [clusters, setClusterMatches] = useState([])
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()

  const search = async () => {
    if (!query.trim()) return
    setLoading(true)
    api.post('/search', { query, limit: 20 }).then(r => {
      setResults(r.data.results || [])
      setClusterMatches(r.data.cluster_matches || [])
    }).finally(() => setLoading(false))
  }

  const EXAMPLES = [
    'AI tools in Indian classrooms',
    'student mental health crisis',
    'NEP 2020 implementation signals',
    'foreign university India campus',
    'vernacular language EdTech',
  ]

  return (
    <div className="page">
      <div className="page-header">
        <div className="page-title">Semantic Search</div>
        <div className="page-sub">Natural language search — finds signals by meaning, not just keywords</div>
      </div>

      <div className="card" style={{ marginBottom: 16 }}>
        <div style={{ display: 'flex', gap: 10 }}>
          <input
            value={query} onChange={e => setQuery(e.target.value)}
            placeholder='e.g. "show me signals about student mental health in rural India"'
            onKeyDown={e => e.key === 'Enter' && search()}
            style={{ flex: 1 }}
          />
          <button className="btn btn-primary" onClick={search} disabled={loading}>
            {loading ? '...' : '🔍 Search'}
          </button>
        </div>
        <div style={{ marginTop: 10, display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          <span style={{ fontSize: 11, color: 'var(--text3)', marginRight: 4 }}>Try:</span>
          {EXAMPLES.map(ex => (
            <button key={ex} className="btn btn-secondary btn-sm"
              onClick={() => { setQuery(ex); setTimeout(search, 100) }}>{ex}</button>
          ))}
        </div>
      </div>

      {/* Cluster matches */}
      {clusters.length > 0 && (
        <div style={{ marginBottom: 12 }}>
          <span className="section-label">Matching Clusters</span>
          <div style={{ display: 'flex', gap: 10 }}>
            {clusters.map(c => (
              <div key={c.id} className="card-sm" style={{ flex: 1, cursor: 'pointer' }} onClick={() => navigate('/clusters')}>
                <div style={{ fontSize: 13, fontWeight: 500 }}>{c.name}</div>
                <div style={{ fontSize: 12, color: 'var(--text3)' }}>{c.signal_count} signals · avg {c.avg_score?.toFixed(1)}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Results */}
      {results.length > 0 && (
        <div>
          <span className="section-label">{results.length} signals found</span>
          {results.map(s => (
            <div key={s.id} className="signal-card" onClick={() => navigate(`/signals/${s.id}`)}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 10 }}>
                <div className="signal-title">{s.title}</div>
                <span style={{ fontSize: 11, color: 'var(--text3)', flexShrink: 0 }}>
                  {(s.similarity * 100).toFixed(0)}% match
                </span>
              </div>
              <div className="signal-summary">{s.summary}</div>
              <div className="signal-meta">
                <BandBadge band={s.band} />
                <span style={{ fontSize: 12, fontWeight: 600, color: getBandColor(s.band) }}>{s.score_total?.toFixed(1)}</span>
                {(s.pestle_drivers || []).slice(0,3).map(d => <Tag key={d} label={d} driver />)}
              </div>
            </div>
          ))}
        </div>
      )}

      {!loading && results.length === 0 && query && (
        <EmptyState icon="🔍" message="No signals found for this query. Try different keywords." />
      )}
    </div>
  )
}

// ══════════════════════════════════════════════════════
// CLUSTERS PAGE
// ══════════════════════════════════════════════════════
export function ClustersPage() {
  const [clusters, setClusters] = useState([])
  const [loading, setLoading] = useState(true)
  const [selected, setSelected] = useState(null)
  const [signals, setSignals] = useState([])
  const navigate = useNavigate()

  useEffect(() => {
    api.get('/clusters').then(r => setClusters(r.data)).finally(() => setLoading(false))
  }, [])

  const selectCluster = (c) => {
    setSelected(c)
    if (c.signal_ids?.length) {
      Promise.all(c.signal_ids.slice(0,5).map(id => api.get(`/signals/${id}`))).then(results => {
        setSignals(results.map(r => r.data))
      })
    }
  }

  if (loading) return <div className="page"><Spinner /></div>

  return (
    <div className="page">
      <div className="page-header">
        <div className="page-title">Signal Clusters</div>
        <div className="page-sub">Auto-detected thematic groups — where signals converge into trends</div>
      </div>

      <div style={{ display: 'flex', gap: 16 }}>
        {/* Cluster list */}
        <div style={{ width: 300, flexShrink: 0 }}>
          {clusters.length === 0
            ? <EmptyState icon="🌐" message="No clusters yet. Approve more signals to generate clusters." />
            : clusters.map(c => (
                <div key={c.id}
                  className={`signal-card ${selected?.id === c.id ? 'active' : ''}`}
                  onClick={() => selectCluster(c)}>
                  <div className="signal-title">{c.name}</div>
                  <div style={{ display: 'flex', gap: 8, alignItems: 'center', marginTop: 6 }}>
                    <span style={{ fontSize: 12, fontWeight: 600, color: getBandColor(c.avg_score > 7.5 ? 'trend' : c.avg_score > 5.5 ? 'strong' : 'moderate') }}>
                      {c.avg_score?.toFixed(1)}
                    </span>
                    <span style={{ fontSize: 11, color: 'var(--text3)' }}>{c.signal_count} signals</span>
                    <span className={`status-pill ${c.status === 'published' ? 'status-approved' : 'status-inbox'}`}>
                      {c.status}
                    </span>
                  </div>
                  {(c.pestle_drivers || []).slice(0,3).map(d => <Tag key={d} label={d} driver />)}
                </div>
              ))
          }
        </div>

        {/* Cluster detail */}
        {selected && (
          <div style={{ flex: 1 }}>
            <div className="card" style={{ marginBottom: 12 }}>
              <h2 style={{ fontSize: 17, fontWeight: 600, marginBottom: 8 }}>{selected.name}</h2>
              {selected.description && (
                <p style={{ fontSize: 13, color: 'var(--text2)', lineHeight: 1.6, marginBottom: 10 }}>{selected.description}</p>
              )}
              {selected.narrative && (
                <div style={{ background: 'rgba(15,110,86,.08)', border: '1px solid rgba(15,110,86,.2)', borderRadius: 8, padding: 12, marginBottom: 10 }}>
                  <div style={{ fontSize: 11, fontWeight: 600, color: '#1DB899', marginBottom: 4 }}>Cluster Narrative</div>
                  <p style={{ fontSize: 13, color: 'var(--text)', lineHeight: 1.6 }}>{selected.narrative}</p>
                </div>
              )}
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                {(selected.pestle_drivers || []).map(d => <Tag key={d} label={d} driver />)}
                {(selected.geo_tags || []).map(g => <span key={g} className="tag">🌍 {g}</span>)}
                <span className="tag">Avg score: {selected.avg_score?.toFixed(1)}</span>
              </div>
            </div>

            {signals.length > 0 && (
              <div className="card">
                <span className="section-label">Signals in this cluster</span>
                {signals.map(s => (
                  <SignalCard key={s.id} signal={s} compact onClick={() => navigate(`/signals/${s.id}`)} />
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}

// ══════════════════════════════════════════════════════
// SOURCES PAGE
// ══════════════════════════════════════════════════════
export function SourcesPage() {
  const [sources, setSources] = useState([])
  const [loading, setLoading] = useState(true)
  const [polling, setPolling] = useState({})
  const { addNotification } = useStore()
  const [form, setForm] = useState({ name: '', url: '', feed_url: '', source_type: 'rss', tier: 2, poll_minutes: 60 })
  const [showForm, setShowForm] = useState(false)

  const load = () => api.get('/sources').then(r => setSources(r.data)).finally(() => setLoading(false))
  useEffect(() => { load() }, [])

  const poll = async (id, name) => {
    setPolling(p => ({ ...p, [id]: true }))
    await api.post(`/sources/${id}/poll`)
    addNotification(`Polling ${name}...`)
    setTimeout(() => { setPolling(p => ({ ...p, [id]: false })); load() }, 3000)
  }

  const pollAll = async () => {
    await api.post('/sources/poll-all')
    addNotification('Polling all sources in background...')
  }

  const addSource = async () => {
    await api.post('/sources', form)
    addNotification('Source added ✓')
    setShowForm(false)
    load()
  }

  const tierLabel = { 1: 'T1', 2: 'T2', 3: 'T3' }
  const tierColor = { 1: '#1DB899', 2: '#4f8ef7', 3: '#8b93a8' }

  if (loading) return <div className="page"><Spinner /></div>

  return (
    <div className="page">
      <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <div className="page-title">Sources</div>
          <div className="page-sub">{sources.length} configured sources — {sources.filter(s=>s.is_active).length} active</div>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <button className="btn btn-secondary" onClick={pollAll}>⚡ Poll all now</button>
          <button className="btn btn-primary" onClick={() => setShowForm(!showForm)}>+ Add source</button>
        </div>
      </div>

      {showForm && (
        <div className="card" style={{ marginBottom: 16 }}>
          <span className="section-label">Add new source</span>
          <div className="g3" style={{ marginTop: 8 }}>
            <div><label>Name</label><input value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} placeholder="Times Higher Ed" /></div>
            <div><label>URL</label><input value={form.url} onChange={e => setForm(f => ({ ...f, url: e.target.value }))} placeholder="https://..." /></div>
            <div><label>Feed URL (RSS)</label><input value={form.feed_url} onChange={e => setForm(f => ({ ...f, feed_url: e.target.value }))} placeholder="https://.../feed.xml" /></div>
            <div><label>Type</label>
              <select value={form.source_type} onChange={e => setForm(f => ({ ...f, source_type: e.target.value }))}>
                <option value="rss">RSS</option><option value="api">API</option><option value="scraper">Scraper</option>
              </select>
            </div>
            <div><label>Tier (1=auth, 2=journalism, 3=social)</label>
              <select value={form.tier} onChange={e => setForm(f => ({ ...f, tier: Number(e.target.value) }))}>
                <option value={1}>Tier 1 — Authoritative</option><option value={2}>Tier 2 — Journalism</option><option value={3}>Tier 3 — Social</option>
              </select>
            </div>
            <div><label>Poll interval (minutes)</label>
              <input type="number" value={form.poll_minutes} onChange={e => setForm(f => ({ ...f, poll_minutes: Number(e.target.value) }))} />
            </div>
          </div>
          <div style={{ marginTop: 10, display: 'flex', gap: 8 }}>
            <button className="btn btn-primary" onClick={addSource}>Add source</button>
            <button className="btn btn-secondary" onClick={() => setShowForm(false)}>Cancel</button>
          </div>
        </div>
      )}

      <table className="table">
        <thead>
          <tr><th>Source</th><th>Type</th><th>Tier</th><th>Last polled</th><th>Items today</th><th>Health</th><th>Actions</th></tr>
        </thead>
        <tbody>
          {sources.map(s => {
            const health = s.consecutive_failures >= 3 ? 'failing' : s.consecutive_failures >= 1 ? 'degraded' : 'healthy'
            return (
              <tr key={s.id}>
                <td>
                  <div style={{ fontWeight: 500, color: 'var(--text)' }}>{s.name}</div>
                  <div style={{ fontSize: 11, color: 'var(--text3)' }}>{s.url}</div>
                </td>
                <td><span className="tag">{s.source_type}</span></td>
                <td><span style={{ fontSize: 11, fontWeight: 700, color: tierColor[s.tier] }}>{tierLabel[s.tier]}</span></td>
                <td>{s.last_polled ? formatDate(s.last_polled) : '—'}</td>
                <td>{s.items_today || 0}</td>
                <td><div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <div className={`health-dot health-${health}`} />
                  <span style={{ fontSize: 11 }}>{health}</span>
                </div></td>
                <td>
                  <button className="btn btn-secondary btn-sm" onClick={() => poll(s.id, s.name)} disabled={polling[s.id]}>
                    {polling[s.id] ? '...' : '⚡ Poll'}
                  </button>
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}

// ══════════════════════════════════════════════════════
// PIPELINE PAGE
// ══════════════════════════════════════════════════════
export function PipelinePage() {
  const [status, setStatus] = useState(null)
  const [rawItems, setRawItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [processing, setProcessing] = useState(false)
  const { addNotification } = useStore()

  const load = () => {
    Promise.all([
      api.get('/pipeline/status'),
      api.get('/raw-items?limit=20')
    ]).then(([s, r]) => {
      setStatus(s.data)
      setRawItems(r.data)
    }).finally(() => setLoading(false))
  }

  useEffect(() => { load() }, [])

  const runPipeline = async () => {
    setProcessing(true)
    await api.post('/sources/process-pending')
    addNotification('Processing pending items...')
    setTimeout(() => { setProcessing(false); load() }, 4000)
  }

  if (loading) return <div className="page"><Spinner /></div>

  const q = status?.queue || {}
  const sigs = status?.signals || {}

  return (
    <div className="page">
      <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <div className="page-title">Pipeline Monitor</div>
          <div className="page-sub">End-to-end pipeline status — ingestion → extraction → scoring → curation</div>
        </div>
        <button className="btn btn-primary" onClick={runPipeline} disabled={processing}>
          {processing ? '⚙️ Processing...' : '▶ Process pending'}
        </button>
      </div>

      {/* Queue stats */}
      <div className="g4" style={{ marginBottom: 16 }}>
        {[
          { lbl: 'Raw items pending', val: q.new || 0, color: q.new > 50 ? '#e89a20' : undefined },
          { lbl: 'Extraction failed', val: q.failed || 0, color: q.failed > 0 ? '#e24b4a' : undefined },
          { lbl: 'In curator inbox', val: sigs.inbox || 0 },
          { lbl: 'Total approved', val: sigs.approved || 0, color: '#1DB899' },
        ].map((s, i) => (
          <div className="card" key={i}>
            <div className="stat-val" style={s.color ? { color: s.color } : {}}>{s.val}</div>
            <div className="stat-lbl">{s.lbl}</div>
          </div>
        ))}
      </div>

      {/* Pipeline flow visual */}
      <div className="card" style={{ marginBottom: 16 }}>
        <span className="section-label">Pipeline Flow</span>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 10, overflow: 'auto' }}>
          {[
            { label: 'Sources', sub: `${status?.sources?.length || 0} active`, color: '#4f8ef7' },
            { label: 'Raw Queue', sub: `${q.new || 0} new`, color: '#e89a20' },
            { label: 'Filter+Dedup', sub: '~70% filtered', color: '#8b93a8' },
            { label: 'NLP Extract', sub: 'LLM+NER', color: '#b0aaff' },
            { label: 'Score (7-dim)', sub: 'Auto-score', color: '#4f8ef7' },
            { label: 'Curator Inbox', sub: `${sigs.inbox || 0} waiting`, color: '#e89a20' },
            { label: 'Published', sub: `${sigs.approved || 0} signals`, color: '#1DB899' },
          ].map((step, i) => (
            <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <div style={{ background: 'var(--bg3)', border: `1px solid ${step.color}`, borderRadius: 8, padding: '8px 12px', textAlign: 'center', minWidth: 90 }}>
                <div style={{ fontSize: 12, fontWeight: 600, color: step.color }}>{step.label}</div>
                <div style={{ fontSize: 11, color: 'var(--text3)', marginTop: 2 }}>{step.sub}</div>
              </div>
              {i < 6 && <span style={{ color: 'var(--text3)', fontSize: 16 }}>→</span>}
            </div>
          ))}
        </div>
      </div>

      {/* Source health */}
      <div className="g2">
        <div className="card">
          <span className="section-label">Source health</span>
          {(status?.sources || []).map(s => (
            <div key={s.name} style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '6px 0', borderBottom: '1px solid var(--bg3)' }}>
              <div className={`health-dot health-${s.health}`} />
              <span style={{ fontSize: 12, flex: 1, color: 'var(--text)' }}>{s.name}</span>
              <span style={{ fontSize: 11, color: 'var(--text3)' }}>{s.items_today || 0} today</span>
              {s.consecutive_failures > 0 && (
                <span style={{ fontSize: 10, color: 'var(--weak)' }}>{s.consecutive_failures} fails</span>
              )}
            </div>
          ))}
        </div>

        {/* Recent raw items */}
        <div className="card">
          <span className="section-label">Recent raw items</span>
          {rawItems.slice(0, 10).map(r => (
            <div key={r.id} style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '5px 0', borderBottom: '1px solid var(--bg3)' }}>
              <span className={`status-pill status-${r.status === 'scored' ? 'approved' : r.status === 'extraction_failed' ? 'rejected' : 'inbox'}`} style={{ fontSize: 10 }}>
                {r.status}
              </span>
              <span style={{ fontSize: 12, color: 'var(--text2)', flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {r.title || 'Untitled'}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}