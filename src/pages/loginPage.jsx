import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../api'
import { useStore } from '../store'

export default function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const { setAuth } = useStore()
  const navigate = useNavigate()

  const login = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const form = new URLSearchParams()
      form.append('username', email)
      form.append('password', password)
      const r = await api.post('/auth/login', form)
      setAuth(r.data.user, r.data.access_token)
      navigate('/')
    } catch {
      setError('Incorrect email or password')
    } finally {
      setLoading(false)
    }
  }

  const demo = (role) => {
    const creds = {
      admin: ['admin@mint.edu', 'admin123'],
      curator: ['curator@mint.edu', 'curator123'],
      analyst: ['analyst@mint.edu', 'analyst123'],
      viewer: ['viewer@mint.edu', 'viewer123'],
    }
    setEmail(creds[role][0])
    setPassword(creds[role][1])
  }

  return (
    <div className="login-wrap">
      <div className="login-box">
        <div className="login-logo">MINT</div>
        <div className="login-sub">Education Signal Scanning & Foresight Platform</div>

        {error && <div className="alert alert-error">{error}</div>}

        <form onSubmit={login}>
          <div style={{ marginBottom: 12 }}>
            <label>Email</label>
            <input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="admin@mint.edu" required />
          </div>
          <div style={{ marginBottom: 20 }}>
            <label>Password</label>
            <input type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="••••••••" required />
          </div>
          <button className="btn btn-primary" type="submit" style={{ width: '100%', justifyContent: 'center' }} disabled={loading}>
            {loading ? 'Signing in...' : 'Sign in →'}
          </button>
        </form>

        <div className="divider" />
        <div style={{ fontSize: 11, color: 'var(--text3)', marginBottom: 8 }}>DEMO ACCOUNTS</div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6 }}>
          {[
            { role: 'admin', label: 'Admin', sub: 'Full access' },
            { role: 'curator', label: 'Curator', sub: 'Review signals' },
            { role: 'analyst', label: 'Analyst', sub: 'Read + export' },
            { role: 'viewer', label: 'Viewer', sub: 'Read only' },
          ].map(({ role, label, sub }) => (
            <button key={role} className="btn btn-secondary" style={{ flexDirection: 'column', gap: 1, padding: '8px 10px' }}
              onClick={() => demo(role)} type="button">
              <span style={{ fontSize: 12, fontWeight: 600 }}>{label}</span>
              <span style={{ fontSize: 10, color: 'var(--text3)' }}>{sub}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}