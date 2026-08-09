import { createContext, useContext, useMemo, useState } from 'react'
import { authApi } from '../services/api'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const raw = localStorage.getItem('estateflow_user')
    return raw ? JSON.parse(raw) : null
  })
  const [token, setToken] = useState(() => localStorage.getItem('estateflow_token') || '')

  const login = async (payload) => {
    const response = await authApi.login(payload)
    setUser(response.data)
    setToken(response.data.token)
    localStorage.setItem('estateflow_user', JSON.stringify(response.data))
    localStorage.setItem('estateflow_token', response.data.token)
    return response.data
  }

  const register = async (payload) => authApi.register(payload)

  const logout = () => {
    setUser(null)
    setToken('')
    localStorage.removeItem('estateflow_user')
    localStorage.removeItem('estateflow_token')
  }

  const value = useMemo(() => ({ user, token, login, register, logout }), [user, token])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth must be used inside AuthProvider')
  return context
}
