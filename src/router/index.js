import { createRouter, createWebHistory } from 'vue-router'
import { useUserStore } from '@/stores/user'

const routes = [
  {
    path: '/',
    redirect: () => {
      const userStore = useUserStore()
      return userStore.isLoggedIn ? '/dashboard' : '/auth'
    },
  },
  {
    path: '/auth',
    name: 'Auth',
    component: () => import('@/views/Auth.vue'),
    meta: { requiresGuest: true },
  },
  {
    path: '/dashboard',
    name: 'Dashboard',
    component: () => import('@/views/Dashboard.vue'),
    meta: { requiresAuth: true },
  },
  {
    path: '/ledgers/create',
    name: 'CreateLedger',
    component: () => import('@/views/CreateLedger.vue'),
    meta: { requiresAuth: true },
  },
  {
    path: '/ledgers/:ledgerId',
    name: 'LedgerDetails',
    component: () => import('@/views/LedgerDetails.vue'),
    meta: { requiresAuth: true },
  },
  {
    path: '/ledgers/:ledgerId/details/create',
    name: 'CreateLedgerDetail',
    component: () => import('@/views/CreateLedgerDetail.vue'),
    meta: { requiresAuth: true },
  },
  // 其他路由...
]

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes,
})

// 导航守卫
router.beforeEach((to) => {
  const userStore = useUserStore()
  const isLoggedIn = userStore.isLoggedIn

  // 根路径根据登录状态重定向
  if (to.path === '/') {
    return !isLoggedIn ? '/auth' : '/dashboard'
  }
  if (to.meta.requiresAuth && !isLoggedIn) {
    return '/auth'
  }
  if (to.meta.requiresGuest && isLoggedIn) {
    return '/dashboard'
  }
  return true
})

export default router