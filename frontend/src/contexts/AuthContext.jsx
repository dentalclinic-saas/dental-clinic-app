import { useState, useEffect, createContext, useContext } from 'react'
import axios from 'axios'

const API_URL = 'http://localhost:8080/api/v1'

// Axios interceptor to attach JWT token to all requests
axios.interceptors.request.use((config) => {
  const token = localStorage.getItem('token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
    config.headers['X-Tenant-ID'] = 'demo'
  }
  return config
})

// Axios interceptor to handle 401 responses
axios.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token')
      localStorage.removeItem('auth_user')
      localStorage.removeItem('auth_clinic_id')
      localStorage.removeItem('auth_super_admin')
      localStorage.removeItem('auth_clinic_snapshot')
      window.location.href = '/login'
    }
    return Promise.reject(error)
  }
)

const AuthContext = createContext()

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem('auth_user')
      return saved ? JSON.parse(saved) : null
    } catch {
      return null
    }
  })

  const [clinicId, setClinicId] = useState(() => {
    return localStorage.getItem('auth_clinic_id') || null
  })

  const [isSuperAdmin, setIsSuperAdmin] = useState(() => {
    return localStorage.getItem('auth_super_admin') === 'true'
  })

  const [token, setToken] = useState(() => {
    return localStorage.getItem('token') || null
  })

  const login = async (email, password) => {
    try {
      const response = await axios.post(`${API_URL}/auth/login`, { email, password })
      const jwtToken = response.data.token

      // Store token
      localStorage.setItem('token', jwtToken)
      setToken(jwtToken)

      // Fetch tenant config to get clinic info
      const tenantRes = await axios.get(`http://localhost:8080/api/tenant/config`, {
        headers: { Authorization: `Bearer ${jwtToken}`, 'X-Tenant-ID': 'demo' }
      })

      const tenantData = tenantRes.data

      // Decode JWT to get roles
      const tokenPayload = JSON.parse(atob(jwtToken.split('.')[1]))
      const roles = tokenPayload.roles || []
      const primaryRole = roles.find(r => r.startsWith('ROLE_'))?.replace('ROLE_', '') || 'USER'

      const userData = {
        id: tenantData.id,
        email: email,
        name: tenantData.name,
        role: primaryRole,
        roles: roles,
        tenantSubdomain: tenantData.subdomain,
        colors: tenantData.colors,
        fontFamily: tenantData.fontFamily,
        welcomeMessage: tenantData.welcomeMessage,
        footerText: tenantData.footerText,
        features: tenantData.features
      }

      setUser(userData)
      setClinicId(tenantData.id)
      setIsSuperAdmin(false)

      localStorage.setItem('auth_user', JSON.stringify(userData))
      localStorage.setItem('auth_clinic_id', String(tenantData.id))
      localStorage.setItem('auth_super_admin', 'false')
      localStorage.setItem('auth_clinic_snapshot', JSON.stringify(userData))

      return { success: true }
    } catch (error) {
      console.error('Login error:', error)
      if (error.response?.status === 401 || error.response?.status === 500) {
        return { success: false, error: 'Email o contraseña incorrectos' }
      }
      return { success: false, error: 'Error de conexión con el servidor' }
    }
  }

  const loginAsSuperAdmin = (email, password) => {
    if (email === 'admin@platform.com' && password === 'superadmin2024') {
      const userData = {
        id: 'superadmin',
        email,
        name: 'Super Admin',
        role: 'super_admin'
      }

      setUser(userData)
      setClinicId(null)
      setIsSuperAdmin(true)

      localStorage.setItem('auth_user', JSON.stringify(userData))
      localStorage.setItem('auth_clinic_id', '')
      localStorage.setItem('auth_super_admin', 'true')
      localStorage.removeItem('auth_clinic_snapshot')

      return { success: true }
    }

    return { success: false, error: 'Credenciales incorrectas' }
  }

  const logout = () => {
    setUser(null)
    setClinicId(null)
    setIsSuperAdmin(false)
    setToken(null)
    localStorage.removeItem('auth_user')
    localStorage.removeItem('auth_clinic_id')
    localStorage.removeItem('auth_super_admin')
    localStorage.removeItem('auth_clinic_snapshot')
    localStorage.removeItem('token')
  }

  return (
    <AuthContext.Provider value={{
      user,
      clinicId,
      isSuperAdmin,
      token,
      isAuthenticated: !!user,
      login,
      loginAsSuperAdmin,
      logout
    }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)
