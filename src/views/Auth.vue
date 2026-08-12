<template>
  <div class="page-shell">
    <div class="background-glow glow-one"></div>
    <div class="background-glow glow-two"></div>

    <div class="page-panel">
      <section class="page-card glass-card auth-hero">
        <div class="page-card-inner">
          <p class="hero-badge">Finance Hub</p>
          <h1 class="hero-title">掌控你的财务生活</h1>
          <p class="hero-text">
            记录支出、管理预算、与目标同行，让每一笔消费都更清晰。
          </p>
          <ul class="hero-list">
            <li>轻松记录收支</li>
            <li>可视化财务趋势</li>
            <li>随时随地管理账户</li>
          </ul>
        </div>
      </section>

      <div class="page-card auth-card">
        <div class="page-card-inner">
          <div class="card-hero">
            <h2>欢迎回来</h2>
            <p>登录或创建一个新账号，开始您的财务之旅</p>
          </div>

          <el-tabs v-model="activeTab" stretch>
            <el-tab-pane label="登录" name="login">
              <el-form
                ref="loginFormRef"
                :model="loginForm"
                :rules="loginRules"
                label-width="0"
                @keyup.enter="handleLogin"
              >
                <el-form-item prop="email">
                  <el-input
                    v-model="loginForm.email"
                    placeholder="邮箱"
                    prefix-icon="Message"
                    size="large"
                  />
                </el-form-item>
                <el-form-item prop="password">
                  <el-input
                    v-model="loginForm.password"
                    type="password"
                    placeholder="密码"
                    prefix-icon="Lock"
                    size="large"
                    show-password
                  />
                </el-form-item>
                <el-form-item>
                  <el-button
                    type="primary"
                    size="large"
                    :loading="loginLoading"
                    @click="handleLogin"
                  >
                    登 录
                  </el-button>
                </el-form-item>
              </el-form>
            </el-tab-pane>

            <el-tab-pane label="注册" name="register">
              <el-form
                ref="registerFormRef"
                :model="registerForm"
                :rules="registerRules"
                label-width="0"
                @keyup.enter="handleRegister"
              >
                <el-form-item prop="name">
                  <el-input
                    v-model="registerForm.name"
                    placeholder="用户名"
                    prefix-icon="User"
                    size="large"
                  />
                </el-form-item>
                <el-form-item prop="email">
                  <el-input
                    v-model="registerForm.email"
                    placeholder="邮箱"
                    prefix-icon="Message"
                    size="large"
                  />
                </el-form-item>
                <el-form-item prop="password">
                  <el-input
                    v-model="registerForm.password"
                    type="password"
                    placeholder="密码"
                    prefix-icon="Lock"
                    size="large"
                    show-password
                  />
                </el-form-item>
                <el-form-item prop="confirmPassword">
                  <el-input
                    v-model="registerForm.confirmPassword"
                    type="password"
                    placeholder="确认密码"
                    prefix-icon="Lock"
                    size="large"
                    show-password
                  />
                </el-form-item>
                <el-form-item>
                  <el-button
                    type="primary"
                    size="large"
                    :loading="registerLoading"
                    @click="handleRegister"
                  >
                    注 册
                  </el-button>
                </el-form-item>
              </el-form>
            </el-tab-pane>
          </el-tabs>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { useUserStore } from '@/stores/user'

const router = useRouter()
const userStore = useUserStore()

// 当前激活的 Tab
const activeTab = ref('login')

// ---------- 登录表单 ----------
const loginFormRef = ref(null)
const loginForm = reactive({
  email: '',
  password: '',
})
const loginLoading = ref(false)

const loginRules = {
  email: [
    { required: true, message: '请输入邮箱', trigger: 'blur' },
    { type: 'email', message: '请输入正确的邮箱地址', trigger: 'blur' },
  ],
  password: [{ required: true, message: '请输入密码', trigger: 'blur' }],
}

const handleLogin = async () => {
  if (!loginFormRef.value) return
  await loginFormRef.value.validate(async (valid) => {
    if (!valid) return
    loginLoading.value = true
    try {
      await userStore.login(loginForm)
      ElMessage.success('登录成功')
      router.push('/dashboard')
    } catch (error) {
      // 错误已在拦截器中处理
    } finally {
      loginLoading.value = false
    }
  })
}

// ---------- 注册表单 ----------
const registerFormRef = ref(null)
const registerForm = reactive({
  name: '',
  email: '',
  password: '',
  confirmPassword: '',
})
const registerLoading = ref(false)

// 自定义校验：确认密码
const validateConfirm = (rule, value, callback) => {
  if (value !== registerForm.password) {
    callback(new Error('两次密码输入不一致'))
  } else {
    callback()
  }
}

const registerRules = {
  name: [
    { required: true, message: '请输入用户名', trigger: 'blur' },
    { min: 3, max: 20, message: '长度在 3 到 20 个字符', trigger: 'blur' },
  ],
  email: [
    { required: true, message: '请输入邮箱', trigger: 'blur' },
    { type: 'email', message: '请输入正确的邮箱地址', trigger: 'blur' },
  ],
  password: [
    { required: true, message: '请输入密码', trigger: 'blur' },
    { min: 6, message: '密码至少 6 位', trigger: 'blur' },
  ],
  confirmPassword: [
    { required: true, message: '请确认密码', trigger: 'blur' },
    { validator: validateConfirm, trigger: 'blur' },
  ],
}

const handleRegister = async () => {
  if (!registerFormRef.value) return
  await registerFormRef.value.validate(async (valid) => {
    if (!valid) return
    registerLoading.value = true
    try {
      await userStore.register(registerForm)
      ElMessage.success('注册成功，已自动登录')
      router.push('/dashboard')
    } catch (error) {
      // 错误已在拦截器中处理
    } finally {
      registerLoading.value = false
    }
  })
}
</script>

<style scoped>
.page-shell {
  position: relative;
  overflow: hidden;
}

.background-glow {
  position: absolute;
  border-radius: 50%;
  filter: blur(18px);
  opacity: 0.7;
  pointer-events: none;
}

.glow-one {
  width: 260px;
  height: 260px;
  top: -40px;
  left: -50px;
  background: rgba(99, 102, 241, 0.24);
}

.glow-two {
  width: 320px;
  height: 320px;
  right: -80px;
  bottom: -90px;
  background: rgba(192, 132, 252, 0.2);
}

.page-panel {
  position: relative;
  z-index: 1;
  width: min(100%, 980px);
  display: grid;
  grid-template-columns: 1.05fr 0.95fr;
  gap: 24px;
  align-items: center;
}

.auth-hero,
.page-card {
  border-radius: 28px;
  background: rgba(255, 255, 255, 0.78);
  backdrop-filter: blur(14px);
  box-shadow: 0 20px 60px rgba(15, 23, 42, 0.12);
  border: 1px solid rgba(255, 255, 255, 0.65);
}

.auth-card {
  padding: 8px 4px 4px;
}

.page-card-inner {
  padding: 32px;
}

.card-hero {
  margin-bottom: 16px;
  text-align: center;
}

.card-hero h2 {
  margin: 0 0 8px;
  font-size: 1.75rem;
  color: var(--text-strong);
}

.card-hero p {
  margin: 0;
  color: var(--text-muted);
}

.hero-badge {
  display: inline-flex;
  align-items: center;
  padding: 8px 14px;
  border-radius: 999px;
  font-size: 0.8rem;
  font-weight: 700;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: var(--accent-strong);
  background: rgba(99, 102, 241, 0.12);
  margin-bottom: 18px;
}

.hero-title {
  margin: 0 0 18px;
  color: var(--text-strong);
  line-height: 1.05;
}

.hero-text {
  margin: 0;
  font-size: 1rem;
  max-width: 44rem;
}

.hero-list {
  list-style: none;
  margin: 24px 0 0;
  padding: 0;
  display: grid;
  gap: 12px;
}

.hero-list li {
  display: flex;
  align-items: center;
  gap: 10px;
  color: var(--text-strong);
  font-weight: 500;
}

.hero-list li::before {
  content: '✓';
  width: 22px;
  height: 22px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border-radius: 999px;
  color: #ffffff;
  background: linear-gradient(135deg, #6366f1, #8b5cf6);
}

:deep(.el-tabs__item) {
  font-size: 16px;
  font-weight: 600;
  color: var(--text-muted);
}

:deep(.el-tabs__item.is-active) {
  color: var(--accent-strong);
}

:deep(.el-tabs__active-bar) {
  height: 3px;
  border-radius: 999px;
  background: linear-gradient(135deg, #6366f1, #8b5cf6);
}

:deep(.el-tabs__nav-wrap::after) {
  display: none;
}

:deep(.el-form-item) {
  margin-bottom: 18px;
}

:deep(.el-input__wrapper) {
  border-radius: 14px;
  border: 1px solid #e5e7eb;
  box-shadow: none;
  padding: 0 14px;
  background: #f9fafb;
}

:deep(.el-input__wrapper.is-focus) {
  box-shadow: 0 0 0 3px rgba(99, 102, 241, 0.16);
  border-color: #6366f1;
}

:deep(.el-button--primary) {
  width: 100%;
  border: none;
  border-radius: 999px;
  background: linear-gradient(135deg, #6366f1, #8b5cf6);
  font-weight: 600;
  box-shadow: 0 10px 20px rgba(99, 102, 241, 0.25);
}

:deep(.el-button--primary:hover) {
  transform: translateY(-1px);
}

@media (max-width: 900px) {
  .page-panel {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 560px) {
  .page-shell {
    padding: 20px 16px;
  }

  .page-card-inner {
    padding: 24px;
  }

  .card-hero h2 {
    font-size: 1.4rem;
  }

  :deep(.el-tabs__item) {
    font-size: 15px;
  }
}
</style>