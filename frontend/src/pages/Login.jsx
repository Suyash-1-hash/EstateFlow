import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function Login() {
  const navigate = useNavigate()
  const { login } = useAuth()
  const [form, setForm]     = useState({ email: '', password: '', role: 'admin' })
  const [error, setError]   = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const user = await login(form)
      navigate(`/${user.role}`)
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed. Please check your credentials.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="auth-shell">
      <div className="auth-panel">
        <div className="brand">EstateFlow</div>
        <p className="brand-subtitle" style={{ marginBottom: 0 }}>Real Estate Platform</p>
        <h2>Welcome back</h2>
        <p className="muted" style={{ fontSize: '0.9rem' }}>Sign in to manage listings, requests, and users.</p>

        <form className="form-grid" onSubmit={handleSubmit}>
          <div>
            <label style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em', display: 'block', marginBottom: 6 }}>
              Role
            </label>
            <select value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })}>
              <option value="admin">Admin</option>
              <option value="owner">Owner</option>
              <option value="buyer">Buyer</option>
              <option value="agent">Agent</option>
            </select>
          </div>
          <input
            placeholder="Email address"
            type="email"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            required
          />
          <input
            placeholder="Password"
            type="password"
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
            required
          />
          {error && <div className="alert error">{error}</div>}
          <button className="btn btn-primary full-width" type="submit" disabled={loading}>
            {loading ? 'Signing in…' : 'Sign In →'}
          </button>
        </form>

        <p className="muted center" style={{ marginTop: 20, fontSize: '0.88rem' }}>
          No account?{' '}
          <Link to="/register" style={{ color: 'var(--gold-light)', fontWeight: 600 }}>Create one</Link>
        </p>
      </div>
    </div>
  )
}
