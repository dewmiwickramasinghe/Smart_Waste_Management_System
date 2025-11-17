import { createContext, useContext, useState, useEffect } from 'react'
import axios from '../utils/axios'
import toast from 'react-hot-toast'

const AuthContext = createContext()

export const useAuth = () => {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const [token, setToken] = useState(localStorage.getItem('token'))

  // Load user on app start
  useEffect(() => {
    const loadUser = async () => {
      if (token) {
        try {
          const response = await axios.get('/auth/me')
          setUser(response.data.data.user)
        } catch (error) {
          console.error('Error loading user:', error)
          logout()
        }
      }
      setLoading(false)
    }
    
    loadUser()
  }, [token])

  const login = async (email, password) => {
    try {
      const response = await axios.post('/auth/login', { email, password })
      
      const { token: newToken, data } = response.data
      
      setToken(newToken)
      setUser(data.user)
      localStorage.setItem('token', newToken)
      
      toast.success('Login successful!')
      return { success: true }
    } catch (error) {
      const message = error.response?.data?.message || 'Login failed'
      toast.error(message)
      return { success: false, error: message }
    }
  }

  const register = async (userData) => {
    try {
      const response = await axios.post('/auth/register', userData)
      
      // Check if email verification is required
      if (response.data.requiresVerification) {
        toast.success(response.data.message)
        return { 
          success: true, 
          data: {
            requiresVerification: true,
            email: userData.email
          }
        }
      }
      
      // If no verification needed (legacy flow)
      const { token: newToken, data } = response.data
      setToken(newToken)
      setUser(data.user)
      localStorage.setItem('token', newToken)
      
      toast.success('Registration successful!')
      return { success: true, data: response.data.data }
    } catch (error) {
      const message = error.response?.data?.message || 'Registration failed'
      toast.error(message)
      return { success: false, error: message }
    }
  }

  const logout = () => {
    setUser(null)
    setToken(null)
    localStorage.removeItem('token')
    toast.success('Logged out successfully')
  }

  const updateUser = (userData) => {
    setUser(userData)
  }

  const setAuthData = (newToken, userData) => {
    setToken(newToken)
    setUser(userData)
    localStorage.setItem('token', newToken)
  }

  const isAdmin = () => {
    return user && ['admin', 'authority'].includes(user.role)
  }

  const value = {
    user,
    token,
    loading,
    login,
    register,
    logout,
    updateUser,
    setAuthData,
    isAdmin
  }

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  )
}
