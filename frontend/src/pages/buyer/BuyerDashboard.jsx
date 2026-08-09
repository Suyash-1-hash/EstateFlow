import { useEffect, useMemo, useState, useCallback } from 'react'
import DashboardLayout from '../../layouts/DashboardLayout'
import { propertyApi, requestApi, getBuyerRequests, getBuyerProperties } from '../../services/api'
import { useAuth } from '../../context/AuthContext'
import PropertyCard from '../../components/PropertyCard'

const statusColor = { approved: 'var(--green)', rejected: 'var(--red)', pending: 'var(--amber)' }

export default function BuyerDashboard() {
  const { user } = useAuth()
  const [properties, setProperties]   = useState([])
  const [requests, setRequests]       = useState([])
  const [myProperties, setMyProps]    = useState([])
  const [filters, setFilters]         = useState({ city: '', type: 'all' })
  const [message, setMessage]         = useState('')
  const [error, setError]             = useState('')
  const [tab, setTab]                 = useState('browse')

  // FIX: buyer category is stored in user object from login
  const buyerCategory = user?.category || 'buy' // 'buy' or 'rent'

  useEffect(() => {
    propertyApi.getAll().then((r) => setProperties(r.data)).catch(() => {})
  }, [])

  const refreshRequests = useCallback(() => {
    if (!user?.id) return
    // FIX: ensure we handle both array and non-array responses
    getBuyerRequests(user.id)
      .then((r) => {
        const data = r.data
        setRequests(Array.isArray(data) ? data : [])
      })
      .catch(() => setRequests([]))
  }, [user?.id])

  const refreshMyProperties = useCallback(() => {
    if (!user?.id) return
    getBuyerProperties(user.id)
      .then((r) => {
        const data = r.data
        setMyProps(Array.isArray(data) ? data : [])
      })
      .catch(() => setMyProps([]))
  }, [user?.id])

  useEffect(() => { refreshRequests() }, [refreshRequests])
  useEffect(() => { refreshMyProperties() }, [refreshMyProperties])

  // FIX: Refresh My Properties when switching to that tab (picks up newly approved)
  const handleTabChange = (newTab) => {
    setTab(newTab)
    if (newTab === 'properties') refreshMyProperties()
    if (newTab === 'requests') refreshRequests()
  }

  // Filter properties based on buyer category to prevent invalid requests
  const filtered = useMemo(() => properties.filter((p) => {
    const city = !filters.city || p.city.toLowerCase().includes(filters.city.toLowerCase())
    // FIX: if buyer is 'buy' category, only show sale listings; if 'rent', only rent
    const typeFilter = filters.type === 'all'
      ? (buyerCategory === 'buy' ? p.listingType === 'sale' : p.listingType === 'rent')
      : p.listingType === filters.type
    // FIX: enforce category restriction even when filter says 'all'
    const categoryAllowed = buyerCategory === 'buy'
      ? p.listingType === 'sale'
      : p.listingType === 'rent'
    return city && categoryAllowed
  }), [properties, filters, buyerCategory])

  const handleRequest = async (property) => {
    setError('')
    // FIX: Validate category before sending request
    if (buyerCategory === 'buy' && property.listingType === 'rent') {
      setError('Your account is set up for buying only. You cannot request rental properties.')
      setTimeout(() => setError(''), 5000)
      return
    }
    if (buyerCategory === 'rent' && property.listingType === 'sale') {
      setError('Your account is set up for renting only. You cannot request sale properties.')
      setTimeout(() => setError(''), 5000)
      return
    }
    try {
      await requestApi.send({
        propertyId: property.propertyId,
        buyerId: user.id,
        type: property.listingType === 'sale' ? 'buy' : 'rent'
      })
      setMessage(`Request sent for property at ${property.address}`)
      refreshRequests()
      setTimeout(() => setMessage(''), 4000)
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to send request.')
      setTimeout(() => setError(''), 5000)
    }
  }

  return (
    <DashboardLayout title="Buyer Dashboard" subtitle={`Explore available ${buyerCategory === 'buy' ? 'sale' : 'rental'} properties and track your requests.`}>
      {/* Tab bar */}
      <div className="chip-row" style={{ marginBottom: 24 }}>
        {[
          { id: 'browse',     label: '🔍 Browse Properties' },
          { id: 'requests',   label: `📋 My Requests ${requests.length ? `(${requests.length})` : ''}` },
          { id: 'properties', label: `🏠 My Properties ${myProperties.length ? `(${myProperties.length})` : ''}` },
        ].map((t) => (
          <button key={t.id} className={tab === t.id ? 'chip active' : 'chip'} onClick={() => handleTabChange(t.id)}>
            {t.label}
          </button>
        ))}
      </div>

      {message && <div className="alert success" style={{ marginBottom: 20 }}>{message}</div>}
      {error   && <div className="alert error"   style={{ marginBottom: 20 }}>{error}</div>}

      {/* BROWSE */}
      {tab === 'browse' && (
        <>
          <div className="card filter-card filter-bar">
            <input
              placeholder="Filter by city…"
              value={filters.city}
              onChange={(e) => setFilters({ ...filters, city: e.target.value })}
            />
            {/* FIX: hide type filter or lock it to the buyer's category */}
            <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', padding: '6px 12px', background: 'var(--surface-2)', borderRadius: 8, display: 'flex', alignItems: 'center', gap: 6 }}>
              {buyerCategory === 'buy' ? '🏷️ For Sale only' : '🔑 For Rent only'}
            </div>
          </div>

          {filtered.length ? (
            <section className="cards-grid">
              {filtered.map((p) => (
                <PropertyCard key={p.propertyId} property={p} actionLabel="Send Request" onAction={handleRequest} />
              ))}
            </section>
          ) : (
            <div className="empty-state card">
              <div className="empty-icon">🏡</div>
              <h3>No matching properties</h3>
              <p>Try adjusting your city filter.</p>
            </div>
          )}
        </>
      )}

      {/* REQUESTS */}
      {tab === 'requests' && (
        requests.length ? (
          <div style={{ display: 'grid', gap: 14 }}>
            {requests.map((req) => (
              <div key={req.requestId} className="card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
                <div>
                  <p style={{ fontWeight: 600, marginBottom: 4 }}>{req.address}, {req.city}</p>
                  <p style={{ fontSize: '0.83rem', color: 'var(--text-secondary)' }}>
                    Agent: {req.agent} &nbsp;·&nbsp; Type: {req.type}
                  </p>
                </div>
                <span
                  className="badge badge-outline"
                  style={{ color: statusColor[req.status], borderColor: statusColor[req.status] }}
                >
                  {req.status}
                </span>
              </div>
            ))}
          </div>
        ) : (
          <div className="empty-state card">
            <div className="empty-icon">📋</div>
            <h3>No requests yet</h3>
            <p>Browse properties and send a request to get started.</p>
          </div>
        )
      )}

      {/* MY PROPERTIES */}
      {tab === 'properties' && (
        myProperties.length ? (
          <div style={{ display: 'grid', gap: 14 }}>
            {myProperties.map((p, i) => (
              <div key={i} className="card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
                <div>
                  <p style={{ fontWeight: 600, marginBottom: 4 }}>{p.address}, {p.city}</p>
                  <p style={{ fontSize: '0.83rem', color: 'var(--text-secondary)' }}>Type: {p.type}</p>
                </div>
                <span style={{ color: 'var(--gold-light)', fontWeight: 700 }}>₹ {Number(p.price).toLocaleString('en-IN')}</span>
              </div>
            ))}
          </div>
        ) : (
          <div className="empty-state card">
            <div className="empty-icon">🏠</div>
            <h3>No properties yet</h3>
            <p>Properties you buy or rent will appear here after approval.</p>
          </div>
        )
      )}
    </DashboardLayout>
  )
}
