import { useEffect, useState } from 'react'
import DashboardLayout from '../../layouts/DashboardLayout'
import { propertyApi } from '../../services/api'
import { useAuth } from '../../context/AuthContext'

const Field = ({ label, children, span2 }) => (
  <div className={span2 ? 'span-2' : ''}>
    <label style={{ fontSize: '0.76rem', color: 'var(--text-secondary)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em', display: 'block', marginBottom: 6 }}>
      {label}
    </label>
    {children}
  </div>
)

export default function AddProperty() {
  const { user } = useAuth()
  const [agents, setAgents]   = useState([])
  const [message, setMessage] = useState('')
  const [error, setError]     = useState('')
  const [loading, setLoading] = useState(false)
  const [form, setForm] = useState({
    address: '', city: '', yearOfConstruction: '', bedrooms: '',
    size: '', price: '', ownerId: user.id, agentId: '', type: 'sale'
  })

  useEffect(() => {
    propertyApi.getAgents().then((res) => setAgents(res.data)).catch(() => {})
  }, [])

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value })

  const handleSubmit = async (e) => {
    e.preventDefault()
    setMessage(''); setError('')
    setLoading(true)
    try {
      await propertyApi.create({
        ...form, ownerId: user.id,
        yearOfConstruction: Number(form.yearOfConstruction),
        bedrooms: Number(form.bedrooms), size: Number(form.size), price: Number(form.price),
        agentId: Number(form.agentId)
      })
      setMessage('Property added successfully!')
      setForm({ address: '', city: '', yearOfConstruction: '', bedrooms: '', size: '', price: '', ownerId: user.id, agentId: '', type: 'sale' })
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to add property')
    } finally { setLoading(false) }
  }

  return (
    <DashboardLayout title="Add Property" subtitle="Create a new sale or rental listing.">
      <div className="card" style={{ maxWidth: 680 }}>
        <h2 className="section-heading">Property Details</h2>
        <form className="form-grid two-col" onSubmit={handleSubmit}>
          <Field label="Street Address" span2>
            <input placeholder="e.g. 42 MG Road, Sector 5" value={form.address} onChange={set('address')} required />
          </Field>
          <Field label="City">
            <input placeholder="Bhagalpur" value={form.city} onChange={set('city')} required />
          </Field>
          <Field label="Year of Construction">
            <input placeholder="2020" type="number" value={form.yearOfConstruction} onChange={set('yearOfConstruction')} required />
          </Field>
          <Field label="Bedrooms">
            <input placeholder="3" type="number" min="0" value={form.bedrooms} onChange={set('bedrooms')} required />
          </Field>
          <Field label="Size (sq.ft)">
            <input placeholder="1500" type="number" step="0.1" value={form.size} onChange={set('size')} required />
          </Field>
          <Field label="Listing Type">
            <select value={form.type} onChange={set('type')}>
              <option value="sale">For Sale</option>
              <option value="rent">For Rent</option>
            </select>
          </Field>
          <Field label={form.type === 'rent' ? 'Monthly Rent (₹)' : 'Asking Price (₹)'}>
            <input placeholder={form.type === 'rent' ? '12000' : '4500000'} type="number" step="0.01" value={form.price} onChange={set('price')} required />
          </Field>
          <Field label="Assign Agent" span2>
            <select value={form.agentId} onChange={set('agentId')} required>
              <option value="">Select an agent…</option>
              {agents.map((a) => (
                <option key={a.agentId} value={a.agentId}>
                  {a.agentName}{a.rating ? ` — ★${a.rating}` : ''}
                </option>
              ))}
            </select>
          </Field>

          {error   && <div className="alert error   span-2">{error}</div>}
          {message && <div className="alert success span-2">{message}</div>}

          <button className="btn btn-primary span-2 full-width" type="submit" disabled={loading}>
            {loading ? 'Saving…' : 'Save Property →'}
          </button>
        </form>
      </div>
    </DashboardLayout>
  )
}
