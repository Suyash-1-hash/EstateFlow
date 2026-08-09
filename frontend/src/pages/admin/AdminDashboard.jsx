import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import DashboardLayout from '../../layouts/DashboardLayout'
import { adminApi } from '../../services/api'
import StatsCard from '../../components/StatsCard'

export default function AdminDashboard() {
  const [stats, setStats] = useState({ properties: 0, agents: 0, buyers: 0, owners: 0 })
  const [role, setRole]   = useState('agent')
  const [users, setUsers] = useState([])
  const [error, setError] = useState('')

  const loadUsers = async (nextRole = role) => {
    try {
      const res = await adminApi.getUsers(nextRole)
      setUsers(res.data)
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load users')
    }
  }

  useEffect(() => {
    adminApi.getStats().then((res) => setStats(res.data)).catch(() => {})
    loadUsers('agent')
  }, [])

  const handleRemove = async (id) => {
    if (!window.confirm('Remove this user from the platform?')) return
    await adminApi.removeUser(role, id)
    loadUsers(role)
  }

  const switchRole = (next) => { setRole(next); loadUsers(next) }

  return (
    <DashboardLayout title="Admin Dashboard" subtitle="Platform overview and user management.">
      {/* DB Admin Button — routes to the built-in console, same app & database */}
      <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: 20 }}>
        <Link
          to="/admin/database"
          className="btn btn-primary"
          style={{ display: 'inline-flex', alignItems: 'center', gap: 8, textDecoration: 'none' }}
        >
          <span style={{ fontSize: '1.1rem' }}>🗄️</span>
          Open Database Admin
        </Link>
      </div>

      <section className="stats-grid">
        <StatsCard label="Properties"  value={stats.properties} accent="purple" />
        <StatsCard label="Agents"      value={stats.agents}     accent="blue" />
        <StatsCard label="Buyers"      value={stats.buyers}     accent="green" />
        <StatsCard label="Owners"      value={stats.owners}     accent="orange" />
      </section>

      <section className="card">
        <div className="row between wrap" style={{ marginBottom: 16 }}>
          <h2 className="section-heading" style={{ margin: 0 }}>User Management</h2>
          <div className="chip-row">
            {['agent', 'buyer', 'owner'].map((tab) => (
              <button key={tab} className={role === tab ? 'chip active' : 'chip'} onClick={() => switchRole(tab)}>
                {tab}
              </button>
            ))}
          </div>
        </div>

        {error && <div className="alert error" style={{ marginBottom: 12 }}>{error}</div>}

        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>ID</th><th>Name</th><th>Email</th><th>Contact</th><th>Action</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u.id}>
                  <td style={{ color: 'var(--text-secondary)', fontFamily: 'monospace' }}>#{u.id}</td>
                  <td style={{ fontWeight: 600 }}>{u.name}</td>
                  <td style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>{u.email}</td>
                  <td>{u.contactNo}</td>
                  <td>
                    <button className="btn btn-danger btn-sm" onClick={() => handleRemove(u.id)}>
                      Remove
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {!users.length && (
            <div className="empty-state">
              <div className="empty-icon">👤</div>
              <h3>No {role}s found</h3>
            </div>
          )}
        </div>
      </section>
    </DashboardLayout>
  )
}
