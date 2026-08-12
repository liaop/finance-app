import axios from 'axios'
import { ElMessage } from 'element-plus'

const request = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '/api',
  timeout: 10000,
})

// 请求拦截器：自动携带 Token
request.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token')
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => Promise.reject(error)
)

// 响应拦截器：统一错误提示
request.interceptors.response.use(
  (response) => response.data,
  (error) => {
    const msg = error.response?.data?.message || error.response?.data?.error || error.message || '网络错误'
    ElMessage.error(msg)
    // 401 时可跳转登录
    if (error.response?.status === 401) {
      localStorage.removeItem('token')
      // 在应用中统一由页面或路由守卫清理 Pinia 状态；此处直接跳转登录页面
      window.location.href = '/auth'
    }
    return Promise.reject(error)
  }
)

export default request