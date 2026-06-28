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
      this.token = res.token
      this.userInfo = res.user || null
      localStorage.setItem('token', res.token)
      return res
    },
    // 注册
    async register(data) {
      const res = await request.post('/register', data)
      // 注册成功后自动登录
      await this.login({ username: data.username, password: data.password })
      return res
    },
    // 登出
    logout() {
      this.token = ''
      this.userInfo = null
      localStorage.removeItem('token')
    },
  },
  getters: {
    isLoggedIn: (state) => !!state.token,
  },
})