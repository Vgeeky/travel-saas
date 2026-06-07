import axios from 'axios'

const api = axios.create({
  baseURL: '/api/v1',
  headers: { 'Content-Type': 'application/json' },
})

// Inject auth token and tenant id on every request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('access_token')
  if (token) config.headers.Authorization = `Bearer ${token}`

  const tenantId = localStorage.getItem('tenant_id')
  if (tenantId) config.headers['x-tenant-id'] = tenantId

  return config
})

// Handle 401 globally
api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem('access_token')
      localStorage.removeItem('tenant_id')
      window.location.href = '/login'
    }
    return Promise.reject(err)
  }
)

export default api

// --- Auth ---
export const authApi = {
  login: (data: { email: string; password: string }) =>
    api.post('/auth/login', data),
  register: (data: any) => api.post('/auth/register', data),
  profile: () => api.get('/auth/profile'),
}

// --- Flights ---
export const flightsApi = {
  search: (params: any) => api.get('/flights/search', { params }),
  findOne: (id: string) => api.get(`/flights/${id}`),
  create: (data: any) => api.post('/flights', data),
  update: (id: string, data: any) => api.put(`/flights/${id}`, data),
  delete: (id: string) => api.delete(`/flights/${id}`),
}

// --- Hotels ---
export const hotelsApi = {
  search: (params: any) => api.get('/hotels/search', { params }),
  findOne: (id: string) => api.get(`/hotels/${id}`),
  create: (data: any) => api.post('/hotels', data),
  update: (id: string, data: any) => api.put(`/hotels/${id}`, data),
  delete: (id: string) => api.delete(`/hotels/${id}`),
}

// --- Tours ---
export const toursApi = {
  search: (params: any) => api.get('/tours', { params }),
  findOne: (id: string) => api.get(`/tours/${id}`),
  create: (data: any) => api.post('/tours', data),
  update: (id: string, data: any) => api.put(`/tours/${id}`, data),
  delete: (id: string) => api.delete(`/tours/${id}`),
}

// --- Bookings ---
export const bookingsApi = {
  create: (data: any) => api.post('/bookings', data),
  myBookings: () => api.get('/bookings/my-bookings'),
  findAll: (params?: any) => api.get('/bookings', { params }),
  findOne: (id: string) => api.get(`/bookings/${id}`),
  stats: () => api.get('/bookings/stats'),
  confirm: (id: string) => api.put(`/bookings/${id}/confirm`),
  cancel: (id: string, reason: string) =>
    api.put(`/bookings/${id}/cancel`, { reason }),
}

// --- Tenants ---
export const tenantsApi = {
  create: (data: any) => api.post('/tenants', data),
  getMe: () => api.get('/tenants/me'),
  update: (data: any) => api.put('/tenants/me', data),
  updateSettings: (data: any) => api.put('/tenants/me/settings', data),
  findAll: (params?: any) => api.get('/tenants', { params }),
}

// --- Users ---
export const usersApi = {
  findAll: (params?: any) => api.get('/users', { params }),
  updateMe: (data: any) => api.put('/users/me', data),
  createStaff: (data: any) => api.post('/users/staff', data),
}

// --- Payments ---
export const paymentsApi = {
  createIntent: (bookingId: string) =>
    api.post(`/payments/create-intent/${bookingId}`),
  manualPayment: (bookingId: string, data: any) =>
    api.post(`/payments/manual/${bookingId}`, data),
}
