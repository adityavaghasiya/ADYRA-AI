import { createContext, useContext, useEffect, useMemo, useState } from 'react'

const AppContext = createContext(null)
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000/api'

async function apiRequest(path, options = {}) {
  const token = localStorage.getItem('jlearning-token')
  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  })
  const data = await response.json().catch(() => ({}))
  if (!response.ok) throw new Error(data.message || 'Request failed')
  return data
}

export function AppProvider({ children }) {
  const [user, setUser] = useState(() => JSON.parse(localStorage.getItem('jlearning-user')) || null)
  const [theme, setTheme] = useState(() => localStorage.getItem('jlearning-theme') || 'light')

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark')
    localStorage.setItem('jlearning-theme', theme)
  }, [theme])

  const saveSession = (nextUser, token) => {
    setUser(nextUser)
    localStorage.setItem('jlearning-user', JSON.stringify(nextUser))
    if (token) localStorage.setItem('jlearning-token', token)
  }

  const login = async (profile) => {
    if (profile?.email && profile?.password) {
      const data = await apiRequest('/auth/login', { method: 'POST', body: JSON.stringify(profile) })
      saveSession(data.user, data.token)
      return data.user
    }
    const next = profile || { name: 'Alex Morgan', email: 'alex@jlearning.ai', category: 'Working Professional', age: 24, language: 'English', interests: ['Python', 'Web Development'] }
    saveSession(next)
    return next
  }

  const register = async (profile) => {
    const data = await apiRequest('/auth/register', { method: 'POST', body: JSON.stringify(profile) })
    saveSession(data.user, data.token)
    return data.user
  }

  const updateUser = async (updates) => {
    const token = localStorage.getItem('jlearning-token')
    let next
    if (token) {
      const data = await apiRequest('/auth/me', { method: 'PATCH', body: JSON.stringify(updates) })
      next = data.user
    } else {
      next = { ...user, ...updates }
    }
    saveSession(next)
    return next
  }

  const logout = () => {
    setUser(null)
    localStorage.removeItem('jlearning-user')
    localStorage.removeItem('jlearning-token')
  }

  const value = useMemo(() => ({ user, login, register, logout, updateUser, apiRequest, theme, setTheme }), [user, theme])
  return <AppContext.Provider value={value}>{children}</AppContext.Provider>
}

export const useApp = () => useContext(AppContext)
