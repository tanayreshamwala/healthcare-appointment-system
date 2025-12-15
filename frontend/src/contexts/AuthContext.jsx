import { createContext, useContext, useState, useEffect } from 'react'

const AuthContext = createContext()

export const useAuth = () => {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}

export const AuthProvider = ({ children }) => {
  // Mock authentication - in a real app, this would handle real auth
  // Initialize from localStorage to persist across page refreshes
  const [user, setUser] = useState(() => {
    const storedUser = localStorage.getItem('mockAuthUser')
    return storedUser ? JSON.parse(storedUser) : null
  })

  // Update localStorage whenever user changes
  useEffect(() => {
    if (user) {
      localStorage.setItem('mockAuthUser', JSON.stringify(user))
    } else {
      localStorage.removeItem('mockAuthUser')
    }
  }, [user])

  const login = (username) => {
    const userData = { 
      username: username,
      identifier: username,
      role: 'admin' // Mock role
    }
    setUser(userData)
  }

  const logout = () => {
    setUser(null)
    localStorage.removeItem('mockAuthUser')
  }

  const value = {
    user,
    login,
    logout,
    isAuthenticated: !!user
  }

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  )
}

