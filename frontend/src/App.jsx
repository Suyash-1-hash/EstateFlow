import { Navigate, Route, Routes } from 'react-router-dom'
import Login from './pages/Login'
import Register from './pages/Register'
import AdminDashboard from './pages/admin/AdminDashboard'
import DatabaseAdmin from './pages/admin/DatabaseAdmin'
import OwnerDashboard from './pages/owner/OwnerDashboard'
import AddProperty from './pages/owner/AddProperty'
import BuyerDashboard from './pages/buyer/BuyerDashboard'
import AgentDashboard from './pages/agent/AgentDashboard'
import ProtectedRoute from './components/ProtectedRoute'
import { useAuth } from './context/AuthContext'

function HomeRedirect() {
  const { user } = useAuth()
  if (!user) return <Navigate to="/login" replace />
  return <Navigate to={`/${user.role}`} replace />
}

function NotFound() {
  return (
    <div className="auth-shell">
      <div className="auth-panel" style={{ textAlign: 'center' }}>
        <div style={{ fontSize: '3rem', marginBottom: 16 }}>404</div>
        <h2 style={{ fontFamily: 'DM Serif Display, serif' }}>Page not found</h2>
        <p className="muted" style={{ marginTop: 8 }}>The page you're looking for doesn't exist.</p>
        <a href="/login" className="btn btn-primary" style={{ marginTop: 20, display: 'inline-flex' }}>Go to Login</a>
      </div>
    </div>
  )
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<HomeRedirect />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      <Route path="/admin" element={<ProtectedRoute allowedRoles={['admin']}><AdminDashboard /></ProtectedRoute>} />
      <Route path="/admin/database" element={<ProtectedRoute allowedRoles={['admin']}><DatabaseAdmin /></ProtectedRoute>} />
      <Route path="/owner" element={<ProtectedRoute allowedRoles={['owner']}><OwnerDashboard /></ProtectedRoute>} />
      <Route path="/owner/add-property" element={<ProtectedRoute allowedRoles={['owner']}><AddProperty /></ProtectedRoute>} />
      <Route path="/buyer" element={<ProtectedRoute allowedRoles={['buyer']}><BuyerDashboard /></ProtectedRoute>} />
      <Route path="/agent" element={<ProtectedRoute allowedRoles={['agent']}><AgentDashboard /></ProtectedRoute>} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  )
}
