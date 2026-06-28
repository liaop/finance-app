<template>
  <!-- 核心：路由出口，所有页面将在此渲染 -->
  <router-view />
</template>

<script setup>
import { onMounted } from 'vue'
import { useUserStore } from '@/stores/user'

// 应用初始化：从 localStorage 恢复登录状态
const userStore = useUserStore()
onMounted(() => {
  // 如果 token 存在但 userInfo 为空，可尝试自动获取用户信息
  if (userStore.token && !userStore.userInfo) {
    // 调用接口获取用户信息（可选）
    // userStore.fetchUserInfo()
  }
})
</script>

<style>
/* 全局 CSS 重置或基础样式 */
html, body {
  margin: 0;
  padding: 0;
  height: 100%;
  font-family: 'Helvetica Neue', Arial, sans-serif;
}
#app {
  height: 100%;
}
</style>