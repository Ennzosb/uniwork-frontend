import axios from 'axios'

const api = axios.create({
  baseURL: 'http://localhost:3000/api',
  headers: {
    'Content-Type': 'application/json',
  },
})

api.interceptors.request.use(config => {
  const token = localStorage.getItem('token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

api.interceptors.response.use(
  response => response,
  error => {
    if (error.response?.status === 401) {
      const isAuthRoute = error.config?.url?.includes('/auth/login') ||
                          error.config?.url?.includes('/auth/register') ||
                          error.config?.url?.includes('/auth/logout') ||
                          error.config?.url?.includes('/auth/change-password') ||
                          error.config?.url?.includes('/auth/change-email')
      if (!isAuthRoute) {
        const token = localStorage.getItem('token')
        if (token) {
          localStorage.removeItem('token')
          window.location.href = '/login'
        }
      }
    }
    return Promise.reject(error)
  }
)

export default api