<template>
  <div class="welcome-page">
    <div class="welcome-card">
      <h1>欢迎来到财务管理系统</h1>
      <p>这里是您的个人财务中心，帮助您随时查看收入、支出和资产变化。</p>
      <button type="button" @click="handleStart">开始使用</button>
    </div>
  </div>
</template>

<script setup>
const handleStart = () => {
  console.log('欢迎页面已加载');
};
</script>

<style scoped>
.welcome-page {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 24px;
  background: linear-gradient(135deg, #f5f7ff 0%, #eef4ff 100%);
}

.welcome-card {
  max-width: 480px;
  width: 100%;
  padding: 32px;
  border-radius: 16px;
  background: #ffffff;
  box-shadow: 0 10px 30px rgba(15, 23, 42, 0.08);
  text-align: center;
}

h1 {
  margin: 0 0 12px;
  font-size: 28px;
  color: #1f2937;
}

p {
  margin: 0 0 24px;
  font-size: 16px;
  line-height: 1.6;
  color: #6b7280;
}

button {
  border: none;
  border-radius: 999px;
  padding: 12px 24px;
  font-size: 15px;
  color: #ffffff;
  background: #2563eb;
  cursor: pointer;
}

button:hover {
  background: #1d4ed8;
}
</style>
