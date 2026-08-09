import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import DashboardLayout from '../../layouts/DashboardLayout'
import { propertyApi } from '../../services/api'
import { useAuth } from '../../context/AuthContext'
import PropertyCard from '../../components/PropertyCard'

export default function OwnerDashboard() {
  const { user }         = useAuth()
  const [properties, setProperties] = useState([])
  const [loading, setLoading]       = useState(true)

  useEffect(() => {
    propertyApi.getByOwner(user.id)
      .then((res) => setProperties(res.data))
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [user.id])

  const sold = properties.filter(p => p.status === 'sold').length
  const rented = properties.filter(p => p.status === 'occupied').length
  const available = properties.filter(p => p.status === 'available').length

  return (
    <DashboardLayout title="My Properties" subtitle="All your listed sale and rental properties.">
      <div className="stats-grid" style={{ gridTemplateColumns: 'repeat(4, 1fr)', marginBottom: 28 }}>
        {[
          { label: 'Total',     val: properties.length, color: '#60a5fa' },
          { label: 'Available', val: available,          color: '#3ecf8e' },
          { label: 'Sold',      val: sold,               color: '#a78bfa' },
          { label: 'Rented',    val: rented,             color: '#f9a8d4' },
        ].map((s) => (
          <div key={s.label} className="stat-card" style={{ borderColor: s.color + '33' }}>
            <div className="stat-label">{s.label}</div>
            <div className="stat-value" style={{ color: s.color }}>{s.val}</div>
          </div>
        ))}
      </div>

      <div className="row between" style={{ marginBottom: 20 }}>
        <h2 className="section-heading" style={{ margin: 0 }}>Your Listings</h2>
        <Link to="/owner/add-property" className="btn btn-primary btn-sm">
          + Add Property
        </Link>
      </div>

      {loading ? (
        <p className="muted">Loading properties…</p>
      ) : (
        <section className="cards-grid">
          {properties.map((p) => <PropertyCard key={p.propertyId} property={p} />)}
        </section>
      )}

      {!loading && !properties.length && (
        <div className="empty-state card">
          <div className="empty-icon">🏠</div>
          <h3>No properties listed yet</h3>
          <p>Add your first property to get started.</p>
          <Link to="/owner/add-property" className="btn btn-primary" style={{ marginTop: 16, display: 'inline-flex' }}>
            + Add Property
          </Link>
        </div>
      )}
    </DashboardLayout>
  )
}