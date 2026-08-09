import { useEffect, useState } from 'react'
import DashboardLayout from '../../layouts/DashboardLayout'
import { requestApi, propertyApi } from '../../services/api'
import { useAuth } from '../../context/AuthContext'
import RequestCard from '../../components/RequestCard'

export default function AgentDashboard() {
  const { user }       = useAuth()
  const [requests, setRequests]     = useState([])
  const [properties, setProperties] = useState([])
  const [filter, setFilter]         = useState('all')
  const [tab, setTab]               = useState('requests') // 'requests' | 'properties'

  const loadRequests = () =>
    requestApi.getForAgent(user.id).then((res) => setRequests(res.data)).catch(() => {})

  // FIX: Load all properties, then filter to this agent's properties
  const loadProperties = () =>
    propertyApi.getAll()
      .then((res) => {
        const all = Array.isArray(res.data) ? res.data : []
        // Filter to only properties assigned to this agent
        const mine = all.filter((p) => p.agentId === user.id)
        setProperties(mine)
      })
      .catch(() => {})

  useEffect(() => {
    loadRequests()
    loadProperties()
  }, [user.id])

  // Refresh properties when switching to the tab
  const handleTabChange = (newTab) => {
    setTab(newTab)
    if (newTab === 'properties') loadProperties()
    if (newTab === 'requests') loadRequests()
  }

  const handleDecision = async (requestId, status) => {
    await requestApi.updateStatus(requestId, status)
    loadRequests()
  }

  const filtered = filter === 'all' ? requests : requests.filter((r) => r.status === filter)

  const counts = {
    all:      requests.length,
    pending:  requests.filter((r) => r.status === 'pending').length,
    approved: requests.filter((r) => r.status === 'approved').length,
    rejected: requests.filter((r) => r.status === 'rejected').length,
  }

  return (
    <DashboardLayout title="Agent Dashboard" subtitle="Review buyer requests and view your listed properties.">
      {/* Main tabs */}
      <div className="chip-row" style={{ marginBottom: 24 }}>
        <button className={tab === 'requests' ? 'chip active' : 'chip'} onClick={() => handleTabChange('requests')}>
          📋 Requests {requests.length ? `(${requests.length})` : ''}
        </button>
        <button className={tab === 'properties' ? 'chip active' : 'chip'} onClick={() => handleTabChange('properties')}>
          🏠 My Properties {properties.length ? `(${properties.length})` : ''}
        </button>
      </div>

      {/* REQUESTS TAB */}
      {tab === 'requests' && (
        <>
          <div className="stats-grid" style={{ gridTemplateColumns: 'repeat(4, 1fr)' }}>
            {[
              { label: 'Total',    val: counts.all,      color: '#60a5fa' },
              { label: 'Pending',  val: counts.pending,  color: '#f5c542' },
              { label: 'Approved', val: counts.approved, color: '#3ecf8e' },
              { label: 'Rejected', val: counts.rejected, color: '#f07070' },
            ].map((s) => (
              <div key={s.label} className="stat-card" style={{ borderColor: s.color + '33' }}>
                <div className="stat-label">{s.label}</div>
                <div className="stat-value" style={{ color: s.color }}>{s.val}</div>
              </div>
            ))}
          </div>

          <div className="row between" style={{ marginBottom: 20, marginTop: 24 }}>
            <h2 className="section-heading" style={{ margin: 0 }}>Incoming Requests</h2>
            <div className="chip-row">
              {['all', 'pending', 'approved', 'rejected'].map((t) => (
                <button key={t} className={filter === t ? 'chip active' : 'chip'} onClick={() => setFilter(t)}>
                  {t}
                </button>
              ))}
            </div>
          </div>

          <section className="cards-grid">
            {filtered.map((r) => (
              <RequestCard key={r.requestId} request={r} onDecision={handleDecision} />
            ))}
          </section>

          {!filtered.length && (
            <div className="empty-state card">
              <div className="empty-icon">📋</div>
              <h3>No {filter === 'all' ? '' : filter} requests</h3>
              <p>New requests from buyers will appear here.</p>
            </div>
          )}
        </>
      )}

      {/* PROPERTIES TAB */}
      {tab === 'properties' && (
        properties.length ? (
          <div style={{ display: 'grid', gap: 14 }}>
            {properties.map((p) => (
              <div key={p.propertyId} className="card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
                <div>
                  <p style={{ fontWeight: 600, marginBottom: 4 }}>{p.address}, {p.city}</p>
                  <p style={{ fontSize: '0.83rem', color: 'var(--text-secondary)' }}>
                    Type: {p.listingType === 'sale' ? 'For Sale' : 'For Rent'} &nbsp;·&nbsp; {p.bedrooms} bed &nbsp;·&nbsp; {p.size} sq.ft
                  </p>
                  <p style={{ fontSize: '0.83rem', color: 'var(--text-secondary)', marginTop: 2 }}>
                    Status: <span style={{ color: p.status === 'available' ? 'var(--green)' : 'var(--red)', fontWeight: 600 }}>{p.status}</span>
                  </p>
                </div>
                <span style={{ color: 'var(--gold-light)', fontWeight: 700 }}>₹ {Number(p.price).toLocaleString('en-IN')}</span>
              </div>
            ))}
          </div>
        ) : (
          <div className="empty-state card">
            <div className="empty-icon">🏠</div>
            <h3>No properties assigned</h3>
            <p>Properties assigned to you will appear here.</p>
          </div>
        )
      )}
    </DashboardLayout>
  )
}
