import { defineStore } from 'pinia'
import request from '@/utils/request'

export const useUserStore = defineStore('user', {
  state: () => ({
    token: localStorage.getItem('token') || '',
    userInfo: null,
  }),
  actions: {
    // 登录
    async login(credentials) {
      const res = await request.post('/login', credentials)
      if (res.access_token) {
        this.token = res.access_token
        this.userInfo = res.user || null
        localStorage.setItem('token', res.access_token)
      }
      return res
    },
    // 获取当前用户信息
    async fetchUser() {
      try {
        let data = await request.get('/user')
        this.userInfo = data.user || data || null
        return this.userInfo
      } catch (e) {
        // 若接口不存在或返回 401，会在拦截器处理跳转
        this.userInfo = null
        return null
      }
    },
    // 注册
    async register(data) {
      const res = await request.post('/register', data)
      if (res.access_token) {
        this.token = res.access_token
        this.userInfo = res.user || null
        localStorage.setItem('token', res.access_token)
      }
      return res
    },
    // 登出
    async logout() {
      try {
        await request.post('/logout')
      } catch (e) {
        // 忽略网络或后端错误，仍清理本地状态
      }
      this.token = ''
      this.userInfo = null
      localStorage.removeItem('token')
    },
  },
  getters: {
    isLoggedIn: (state) => !!state.token,
  },
})