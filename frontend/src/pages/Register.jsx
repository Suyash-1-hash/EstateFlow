import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

// FIX: Move Field component OUTSIDE of Register so it doesn't re-create on every render.
// When defined inside the component, React sees a new component type each render → unmounts
// and remounts the input → loses focus after each keystroke.
const fieldLabelStyle = {
  fontSize: '0.76rem',
  color: 'var(--text-secondary)',
  fontWeight: 600,
  textTransform: 'uppercase',
  letterSpacing: '0.05em',
  display: 'block',
  marginBottom: 6,
}

function Field({ label, children }) {
  return (
    <div>
      <label style={fieldLabelStyle}>{label}</label>
      {children}
    </div>
  )
}

export default function Register() {
  const navigate  = useNavigate()
  const { register } = useAuth()
  const [form, setForm]       = useState({ name: '', email: '', password: '', role: 'owner', contactNo: '', category: 'buy' })
  const [message, setMessage] = useState('')
  const [error, setError]     = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError(''); setMessage('')
    setLoading(true)
    try {
      await register(form)
      setMessage('Account created! Redirecting to login…')
      setTimeout(() => navigate('/login'), 900)
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed')
    } finally { setLoading(false) }
  }

  const handleChange = (field) => (e) => setForm((prev) => ({ ...prev, [field]: e.target.value }))

  return (
    <div className="auth-shell">
      <div className="auth-panel large-panel">
        <div className="brand">EstateFlow</div>
        <h2>Create your account</h2>
        <p className="muted" style={{ fontSize: '0.9rem' }}>Join the platform to buy, sell, or manage real estate.</p>

        <form className="form-grid two-col" onSubmit={handleSubmit}>
          <Field label="Full Name">
            <input
              placeholder="John Doe"
              value={form.name}
              onChange={handleChange('name')}
              required
            />
          </Field>
          <Field label="Contact Number">
            <input
              placeholder="+91 98765 43210"
              value={form.contactNo}
              onChange={handleChange('contactNo')}
              required
            />
          </Field>
          <Field label="Email Address">
            <input
              placeholder="you@example.com"
              type="email"
              value={form.email}
              onChange={handleChange('email')}
              required
            />
          </Field>
          <Field label="Password">
            <input
              placeholder="Min. 8 characters"
              type="password"
              value={form.password}
              onChange={handleChange('password')}
              required
            />
          </Field>
          <Field label="Role">
            <select value={form.role} onChange={handleChange('role')}>
              <option value="owner">Owner</option>
              <option value="buyer">Buyer</option>
              <option value="agent">Agent</option>
              <option value="admin">Admin</option>
            </select>
          </Field>
          {form.role === 'buyer' ? (
            <Field label="Buyer Category">
              <select value={form.category} onChange={handleChange('category')}>
                <option value="buy">Looking to Buy</option>
                <option value="rent">Looking to Rent</option>
              </select>
            </Field>
          ) : <div />}

          {error   && <div className="alert error   span-2">{error}</div>}
          {message && <div className="alert success span-2">{message}</div>}

          <button className="btn btn-primary span-2 full-width" type="submit" disabled={loading}>
            {loading ? 'Creating account…' : 'Create Account →'}
          </button>
        </form>

        <p className="muted center" style={{ marginTop: 20, fontSize: '0.88rem' }}>
          Already have an account?{' '}
          <Link to="/login" style={{ color: 'var(--gold-light)', fontWeight: 600 }}>Sign in</Link>
        </p>
      </div>
    </div>
  )
}
