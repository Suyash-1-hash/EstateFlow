import axios from 'axios'

const resolvedBaseUrl = import.meta.env.VITE_API_BASE_URL
  || `${window.location.protocol}//${window.location.hostname}:8080/api`

const api = axios.create({
  baseURL: 'http://localhost:8000/api'
})

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('estateflow_token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

export const authApi = {
  login: (payload) => api.post('/auth/login', payload),
  register: (payload) => api.post('/auth/register', payload)
}

export const propertyApi = {
  getAll: () => api.get('/properties'),
  getByOwner: (ownerId) => api.get(`/owner/${ownerId}/properties`),
  getAgents: () => api.get('/agents'),
  create: (payload) => api.post('/owner/property', payload)
}

export const requestApi = {
  send: (payload) => api.post('/requests', payload),
  getForAgent: (agentId) => api.get(`/agent/${agentId}/requests`),
  updateStatus: (requestId, status) => api.put(`/requests/${requestId}`, { status })
}

export const adminApi = {
  getStats: () => api.get('/admin/stats'),
  getUsers: (role) => api.get(`/admin/users/${role}`),
  removeUser: (role, id) => api.delete(`/admin/users/${role}/${id}`)
}

export const getBuyerRequests = (buyerId) =>
  api.get(`/buyer/my-requests/${buyerId}`);

export const getBuyerProperties = (buyerId) =>
  api.get(`/buyer/my-properties/${buyerId}`);

// Built-in Database Admin console — talks to the SAME backend/datasource
// as everything else, so no separate server needs to be started.
export const dbAdminApi = {
  ping: () => api.get('/dbadmin/ping'),
  query: (sql) => api.post('/dbadmin/query', { sql })
}