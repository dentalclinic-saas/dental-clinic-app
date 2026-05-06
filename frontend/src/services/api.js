import axios from 'axios'

const API_BASE_URL = 'http://localhost:8080/api/v1'

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
})

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  
  const hostname = window.location.hostname
  const tenantId = hostname !== 'localhost' ? hostname.split('.')[0] : 'demo'
  config.headers['X-Tenant-ID'] = tenantId
  
  return config
}, (error) => Promise.reject(error))

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token')
      localStorage.removeItem('user')
      window.location.href = '/login'
    }
    return Promise.reject(error)
  }
)

export const authAPI = {
  login: (credentials) => api.post('/auth/login', credentials),
}

export const tenantAPI = {
  getConfig: () => api.get('/tenant/config'),
  getAll: () => api.get('/tenant'),
  create: (data) => api.post('/tenant', data),
  updateBranding: (id, data) => api.put(`/tenant/${id}/branding`, data),
  getFeatures: (id) => api.get(`/tenant/${id}/features`),
  setFeature: (id, featureKey, enabled) => api.put(`/tenant/${id}/features/${featureKey}`, { enabled }),
}

export const patientsAPI = {
  getAll: (params = {}) => api.get('/patients', { params }),
  getById: (id) => api.get(`/patients/${id}`),
  create: (data) => api.post('/patients', data),
  update: (id, data) => api.patch(`/patients/${id}`, data),
  delete: (id) => api.delete(`/patients/${id}`),
}

export const dentistsAPI = {
  getAll: (params = {}) => api.get('/dentists', { params }),
  getById: (id) => api.get(`/dentists/${id}`),
  create: (data) => api.post('/dentists', data),
}

export const appointmentsAPI = {
  getAll: (params = {}) => api.get('/appointments', { params }),
  getById: (id) => api.get(`/appointments/${id}`),
  create: (data) => api.post('/appointments', data),
  update: (id, data) => api.patch(`/appointments/${id}`, data),
  cancel: (id) => api.delete(`/appointments/${id}`),
}

export const invoicesAPI = {
  getAll: (params = {}) => api.get('/invoices', { params }),
  getById: (id) => api.get(`/invoices/${id}`),
  create: (data) => api.post('/invoices', data),
}

export default api
