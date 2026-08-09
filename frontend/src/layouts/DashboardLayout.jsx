import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

const navIcons = {
  Dashboard: '◈',
  Overview: '⊡',
  'Add Property': '⊕',
  Browse: '⊟',
  Requests: '⊞',
  'Database Admin': '⬡',
}

const menu = {
  admin:  [{ label: 'Dashboard', path: '/admin' }, { label: 'Database Admin', path: '/admin/database' }],
  owner:  [{ label: 'Overview',     path: '/owner' }, { label: 'Add Property', path: '/owner/add-property' }],
  buyer:  [{ label: 'Browse',       path: '/buyer' }],
  agent:  [{ label: 'Requests',     path: '/agent' }],
}

const roleColors = {
  admin: '#f07070',
  owner: '#c9a84c',
  buyer: '#4f87ff',
  agent: '#3ecf8e',
}

export default function DashboardLayout({ title, subtitle, children }) {
  const { user, logout } = useAuth()
  const navigate       = useNavigate()
  const location       = useLocation()

  const initials = user?.name
    ? user.name.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2)
    : '??'

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="sidebar-top">
          <div className="brand">EstateFlow</div>
          <p className="brand-subtitle">Real Estate Platform</p>
        </div>

        <nav className="sidebar-nav">
          <p className="nav-label">Navigation</p>
          {menu[user.role].map((item) => (
            <Link
              key={item.path}
              to={item.path}
              className={location.pathname === item.path ? 'nav-item active' : 'nav-item'}
            >
              <span style={{ fontSize: '1.1rem', lineHeight: 1 }}>{navIcons[item.label] || '◇'}</span>
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <div className="profile-card">
            <div
              className="profile-avatar"
              style={{ background: `linear-gradient(135deg, ${roleColors[user.role] || '#4f87ff'}, #1a2a4a)` }}
            >
              {initials}
            </div>
            <p className="profile-name">{user.name}</p>
            <p className="profile-role">{user.role}</p>
            <button className="btn btn-secondary full-width btn-sm" onClick={() => { logout(); navigate('/login') }}>
              Sign out
            </button>
          </div>
        </div>
      </aside>

      <main className="content-area">
        <header className="page-header">
          <h1>{title}</h1>
          {subtitle && <p className="muted">{subtitle}</p>}
        </header>
        {children}
      </main>
    </div>
  )
}
