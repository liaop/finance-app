<template>
  <div class="page-shell">
    <div class="page-card dashboard-card">
      <div class="page-card-inner">
        <div class="dashboard-layout">
          <aside class="dashboard-sidebar">
            <div class="sidebar-card">
              <p class="eyebrow">财务中心</p>
              <h1>欢迎，{{ userName }}</h1>
              <p class="description">这里是您的个人财务中心，帮助您随时管理收入、支出和资产变化。</p>

              <div class="user-panel">
                <div class="avatar">{{ initials }}</div>
                <div class="user-meta">
                  <strong>{{ userName }}</strong>
                  <span>{{ userEmail }}</span>
                </div>
              </div>

              <div class="actions">
                <button type="button" class="btn-primary" @click="handleStart">开始使用</button>
                <button type="button" class="btn-secondary" @click="goCreateLedger">创建账本</button>
                <button type="button" class="btn-secondary" @click="handleLogout">退出登录</button>
              </div>

              <div class="sidebar-summary">
                <div>
                  <span class="summary-label">账本数量</span>
                  <strong>{{ ledgers.length }}</strong>
                </div>
                <div>
                  <span class="summary-label">最近记录</span>
                  <strong>{{ ledgers.length ? formatDate(ledgers[0]?.created_at) : '暂无' }}</strong>
                </div>
              </div>
            </div>
          </aside>

          <section class="dashboard-main">
            <div class="section-title-row">
              <div>
                <p class="eyebrow">账本列表</p>
                <h2>我的账本</h2>
              </div>
              <span class="count-badge">{{ ledgers.length }} 个</span>
            </div>

            <div v-if="loading" class="state-card">正在加载账本...</div>
            <div v-else-if="ledgers.length" class="ledger-list">
              <div v-for="ledger in ledgers" :key="ledger.id" class="ledger-item">
                <div class="ledger-item-left">
                  <div class="ledger-icon">{{ (ledger.name || '账').charAt(0) }}</div>
                  <div class="ledger-main">
                    <h3>{{ ledger.name }}</h3>
                    <p v-if="ledger.description" class="ledger-description">{{ ledger.description }}</p>
                    <p v-else class="ledger-description muted">暂无描述</p>
                  </div>
                </div>
                <div class="ledger-item-right">
                  <span class="currency-pill">{{ ledger.currency }}</span>
                  <span class="muted">{{ formatDate(ledger.created_at) }}</span>
                  <div class="action-row">
                    <button type="button" class="mini-btn" @click="openLedgerDetails(ledger)">明细</button>
                    <button type="button" class="mini-btn" @click="startEdit(ledger)">编辑</button>
                    <button type="button" class="mini-btn danger" @click="confirmDelete(ledger)">删除</button>
                  </div>
                </div>
              </div>
            </div>
            <div v-else class="state-card">暂无账本，先创建一个吧。</div>
          </section>
        </div>
      </div>
    </div>
  </div>

  <div v-if="editingLedger" class="modal-overlay" @click.self="cancelEdit">
    <div class="modal-card">
      <h3>编辑账本</h3>
      <label class="field">
        <span>账本名称</span>
        <input v-model="editForm.name" type="text" placeholder="账本名称" />
      </label>
      <label class="field">
        <span>货币</span>
        <select v-model="editForm.currency">
          <option value="CNY">CNY</option>
          <option value="USD">USD</option>
          <option value="EUR">EUR</option>
        </select>
      </label>
      <label class="field">
        <span>描述</span>
        <textarea v-model="editForm.description" rows="4" placeholder="描述账本用途"></textarea>
      </label>
      <div class="modal-actions">
        <button type="button" class="btn-secondary" @click="cancelEdit">取消</button>
        <button type="button" class="btn-primary" @click="submitEdit">保存</button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed, onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { useUserStore } from '@/stores/user'
import request from '@/utils/request'

const router = useRouter()
const userStore = useUserStore()

const userName = computed(() => userStore.userInfo?.name || '财务用户')
const userEmail = computed(() => userStore.userInfo?.email || '暂无邮箱')
const initials = computed(() => userName.value.charAt(0).toUpperCase())
const ledgers = ref([])
const loading = ref(false)
const editingLedger = ref(null)
const editForm = ref({ name: '', currency: 'CNY', description: '' })

const handleStart = () => {
  console.log('欢迎页面已加载')
}

const goCreateLedger = () => {
  router.push('/ledgers/create')
}

const openLedgerDetails = (ledger) => {
  router.push(`/ledgers/${ledger.id}`)
}

const handleLogout = async () => {
  await userStore.logout()
  router.push('/auth')
}

const formatDate = (value) => {
  if (!value) return '—'
  return new Date(value).toLocaleDateString('zh-CN')
}

const fetchLedgers = async () => {
  loading.value = true
  try {
    const data = await request.get('/ledgers')
    ledgers.value = Array.isArray(data) ? data : []
  } catch (error) {
    ledgers.value = []
  } finally {
    loading.value = false
  }
}

const startEdit = (ledger) => {
  editingLedger.value = ledger
  editForm.value = {
    name: ledger.name || '',
    currency: ledger.currency || 'CNY',
    description: ledger.description || '',
  }
}

const cancelEdit = () => {
  editingLedger.value = null
  editForm.value = { name: '', currency: 'CNY', description: '' }
}

const submitEdit = async () => {
  if (!editingLedger.value) return
  if (!editForm.value.name?.trim()) return

  try {
    await request.put(`/ledgers/${editingLedger.value.id}`, {
      name: editForm.value.name.trim(),
      currency: editForm.value.currency,
      description: editForm.value.description.trim(),
    })
    await fetchLedgers()
    cancelEdit()
  } catch (error) {
    // 错误由拦截器统一处理
  }
}

const confirmDelete = async (ledger) => {
  if (!window.confirm(`确定删除账本“${ledger.name}”吗？`)) return

  try {
    await request.delete(`/ledgers/${ledger.id}`)
    await fetchLedgers()
  } catch (error) {
    // 错误由拦截器统一处理
  }
}

onMounted(async () => {
  if (userStore.isLoggedIn) {
    await Promise.all([userStore.fetchUser(), fetchLedgers()])
  }
})
</script>

<style scoped>
.dashboard-card {
  max-width: 1120px;
  width: 100%;
}

.dashboard-layout {
  display: grid;
  grid-template-columns: minmax(280px, 320px) 1fr;
  gap: 24px;
  align-items: start;
}

.dashboard-sidebar {
  display: flex;
}

.sidebar-card {
  width: 100%;
  padding: 24px;
  border-radius: 24px;
  background: linear-gradient(180deg, rgba(248, 250, 252, 0.98), rgba(240, 244, 255, 0.96));
  border: 1px solid rgba(99, 102, 241, 0.12);
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.6);
}

.eyebrow {
  margin: 0 0 8px;
  font-size: 0.8rem;
  font-weight: 700;
  color: var(--accent-strong);
  letter-spacing: 0.12em;
  text-transform: uppercase;
}

h1 {
  margin: 0 0 12px;
  font-size: clamp(1.8rem, 3vw, 2.4rem);
}

.description {
  margin: 0 0 18px;
  color: var(--text-muted);
  max-width: 40rem;
}

.user-panel {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 16px 18px;
  border-radius: 20px;
  background: rgba(255, 255, 255, 0.95);
  border: 1px solid rgba(99, 102, 241, 0.14);
  margin-bottom: 16px;
}

.avatar {
  width: 52px;
  height: 52px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1rem;
  font-weight: 700;
  color: #ffffff;
  background: linear-gradient(135deg, #6366f1, #38bdf8);
}

.user-meta {
  display: flex;
  flex-direction: column;
  min-width: 140px;
}

.user-meta strong {
  color: #111827;
  font-size: 0.95rem;
}

.user-meta span {
  color: var(--text-muted);
  font-size: 0.95rem;
}

.actions {
  display: flex;
  flex-direction: column;
  gap: 10px;
  margin-bottom: 18px;
}

.sidebar-summary {
  display: grid;
  gap: 10px;
  padding: 14px 0 0;
  border-top: 1px solid rgba(99, 102, 241, 0.12);
}

.sidebar-summary > div {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 10px;
  font-size: 0.95rem;
}

.summary-label {
  color: var(--text-muted);
}

.sidebar-summary strong {
  color: var(--text-strong);
}

.dashboard-main {
  border: 1px solid rgba(99, 102, 241, 0.12);
  border-radius: 24px;
  padding: 24px;
  background: rgba(255, 255, 255, 0.82);
}

.section-title-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 16px;
}

.section-title-row h2 {
  margin: 0;
  font-size: 1.12rem;
}

.count-badge {
  padding: 6px 10px;
  border-radius: 999px;
  background: rgba(99, 102, 241, 0.12);
  color: var(--accent-strong);
  font-size: 0.9rem;
}

.ledger-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.ledger-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 16px;
  padding: 16px 18px;
  border-radius: 16px;
  border: 1px solid rgba(99, 102, 241, 0.14);
  background: #fff;
  box-shadow: 0 6px 18px rgba(15, 23, 42, 0.04);
}

.ledger-item-left {
  display: flex;
  align-items: center;
  gap: 12px;
  min-width: 0;
}

.ledger-icon {
  width: 44px;
  height: 44px;
  flex-shrink: 0;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 700;
  color: #ffffff;
  background: linear-gradient(135deg, #6366f1, #8b5cf6);
}

.ledger-main {
  min-width: 0;
}

.ledger-main h3 {
  margin: 0 0 6px;
  font-size: 1rem;
}

.ledger-description {
  margin: 0;
  color: var(--text-muted);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.ledger-item-right {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 6px;
}

.currency-pill {
  padding: 4px 10px;
  border-radius: 999px;
  background: rgba(52, 211, 153, 0.14);
  color: #047857;
  font-size: 0.86rem;
  font-weight: 600;
}

.muted {
  color: var(--text-muted);
}

.state-card {
  padding: 16px 18px;
  border-radius: 16px;
  background: rgba(241, 243, 255, 0.85);
  color: var(--text-muted);
}

.action-row {
  display: flex;
  gap: 8px;
}

.mini-btn {
  border: 0;
  border-radius: 8px;
  padding: 6px 10px;
  cursor: pointer;
  background: rgba(99, 102, 241, 0.12);
  color: var(--accent-strong);
}

.mini-btn.danger {
  background: rgba(239, 68, 68, 0.12);
  color: #b91c1c;
}

.modal-overlay {
  position: fixed;
  inset: 0;
  background: rgba(15, 23, 42, 0.45);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
  z-index: 1000;
}

.modal-card {
  width: min(100%, 480px);
  background: white;
  border-radius: 16px;
  padding: 20px;
  box-shadow: 0 20px 50px rgba(15, 23, 42, 0.16);
}

.modal-card h3 {
  margin: 0 0 16px;
}

.field {
  display: flex;
  flex-direction: column;
  gap: 6px;
  margin-bottom: 12px;
}

.field span {
  color: var(--text-muted);
}

.field input,
.field select,
.field textarea {
  width: 100%;
  padding: 10px 12px;
  border-radius: 8px;
  border: 1px solid #e5e7eb;
}

.modal-actions {
  display: flex;

  justify-content: flex-end;
  gap: 12px;
  margin-top: 8px;
}

@media (max-width: 768px) {
  .section-header {
    flex-direction: column;
    align-items: flex-start;
  }

  .user-panel {
    width: 100%;
    flex-wrap: wrap;
  }

  .ledger-item {
    flex-direction: column;
    align-items: flex-start;
  }

  .ledger-meta {
    align-items: flex-start;
  }
}
</style>
