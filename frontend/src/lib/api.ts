import axios from 'axios'

// Base URL for the API
export const API_BASE_URL = 'http://localhost:3001'

// create axios instance with base configuration
export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
})

// request interceptor to add auth token
apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('auth_token')
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => {
    return Promise.reject(error)
  },
)

// response interceptor to handle common errors
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Clear token and redirect to login
      localStorage.removeItem('auth_token')
      window.location.href = '/'
    }
    return Promise.reject(error)
  },
)

// API service functions
export const authAPI = {
  login: (username: string, password: string) =>
    apiClient.post('/auth/login', { username, password }),
}

// products API
export const productsAPI = {
  getAll: () => apiClient.get('/products'),
  getById: (id: string) => apiClient.get(`/products/${id}`),
  create: (data: { name: string }) => apiClient.post('/products', data),
  update: (id: string, data: { name: string }) =>
    apiClient.patch(`/products/${id}`, data),
  delete: (id: string) => apiClient.delete(`/products/${id}`),
}

// variants API
export const variantsAPI = {
  getAll: (params?: {
    search?: string
    createdBy?: string
    sortBy?: string
    sortOrder?: string
  }) => apiClient.get('/variants', { params }),
  getByProduct: (productId: string) =>
    apiClient.get(`/variants/by-product/${productId}`),
  getById: (id: string) => apiClient.get(`/variants/${id}`),
  create: (data: { name: string; productId: string }) =>
    apiClient.post('/variants', data),
  update: (id: string, data: { name: string }) =>
    apiClient.patch(`/variants/${id}`, data),
  delete: (id: string) => apiClient.delete(`/variants/${id}`),
}
