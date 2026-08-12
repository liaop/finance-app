<template>
  <div class="page-shell">
    <div class="page-card detail-page-card">
      <div class="page-card-inner">
        <div class="section-header">
          <div>
            <p class="eyebrow">账本明细</p>
            <h1>{{ ledger?.name || '账本明细' }}</h1>
            <p class="description">
              {{ ledger?.description || '暂无描述' }}
            </p>
          </div>

          <div class="header-actions">
            <button type="button" class="btn-secondary" @click="goBack">返回账本</button>
            <button type="button" class="btn-primary" @click="goCreate">新增明细</button>
          </div>
        </div>

        <div class="summary-row" v-if="ledger">
          <div class="summary-box">
            <span class="summary-label">货币</span>
            <strong>{{ ledger.currency }}</strong>
          </div>
          <div class="summary-box">
            <span class="summary-label">明细数</span>
            <strong>{{ details.length }}</strong>
          </div>
          <div class="summary-box">
            <span class="summary-label">最新记录</span>
            <strong>{{ details.length ? formatDate(details[0]?.occurred_at) : '暂无' }}</strong>
          </div>
        </div>

        <div v-if="loading" class="state-card">正在加载明细...</div>
        <div v-else-if="details.length" class="detail-list">
          <div v-for="detail in details" :key="detail.id" class="detail-item">
            <div class="detail-main">
              <div class="detail-type" :class="detail.type === 'income' ? 'income' : 'expense'">
                {{ detail.type === 'income' ? '收入' : '支出' }}
              </div>
              <div>
                <h3>{{ detail.category || '未分类' }}</h3>
                <p class="detail-meta">
                  {{ detail.merchant || '无商户' }} · {{ formatDate(detail.occurred_at) }}
                </p>
              </div>
            </div>

            <div class="detail-right">
              <strong class="amount" :class="detail.type === 'income' ? 'income' : 'expense'">
                {{ detail.type === 'income' ? '+' : '-' }}{{ formatCurrency(detail.amount, ledger?.currency || 'CNY') }}
              </strong>
              <p v-if="detail.description" class="detail-description">{{ detail.description }}</p>
              <div class="detail-actions">
                <button type="button" class="mini-btn" @click="goEdit(detail)">编辑</button>
                <button type="button" class="mini-btn danger" @click="confirmDelete(detail)">删除</button>
              </div>
            </div>
          </div>
        </div>
        <div v-else class="state-card">暂无账本明细，先新增一条记录吧。</div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed, onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import request from '@/utils/request'

const route = useRoute()
const router = useRouter()
const ledgerId = computed(() => route.params.ledgerId)

const ledger = ref(null)
const details = ref([])
const loading = ref(false)

const fetchLedger = async () => {
  const data = await request.get(`/ledgers/${ledgerId.value}`)
  ledger.value = data || null
}

const fetchDetails = async () => {
  loading.value = true
  try {
    const data = await request.get(`/ledgers/${ledgerId.value}/details`)
    details.value = Array.isArray(data) ? data : []
  } catch (error) {
    details.value = []
  } finally {
    loading.value = false
  }
}

const formatDate = (value) => {
  if (!value) return '—'
  return new Date(value).toLocaleString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  })
}

const formatCurrency = (value, currency = 'CNY') => {
  const amount = Number(value || 0)
  return new Intl.NumberFormat('zh-CN', {
    style: 'currency',
    currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount)
}

const goBack = () => {
  router.push('/dashboard')
}

const goCreate = () => {
  router.push(`/ledgers/${ledgerId.value}/details/create`)
}

const goEdit = (detail) => {
  router.push({
    path: `/ledgers/${ledgerId.value}/details/create`,
    query: { edit: detail.id },
  })
}

const confirmDelete = async (detail) => {
  if (!window.confirm(`确定删除这条明细“${detail.category || '未分类'}”？`)) return

  try {
    await request.delete(`/ledgers/${ledgerId.value}/details/${detail.id}`)
    await fetchDetails()
  } catch (error) {
    // 交给拦截器统一处理
  }
}

onMounted(async () => {
  await Promise.all([fetchLedger(), fetchDetails()])
})
</script>

<style scoped>
.detail-page-card {
  max-width: 1040px;
}

.header-actions {
  display: flex;
  gap: 12px;
  flex-wrap: wrap;
}

.summary-row {
  display: grid;
  grid-template-columns: repeat(3, minmax(140px, 1fr));
  gap: 16px;
  margin-bottom: 24px;
}

.summary-box {
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 16px 18px;
  border-radius: 18px;
  background: rgba(99, 102, 241, 0.06);
  border: 1px solid rgba(99, 102, 241, 0.12);
}

.summary-label {
  font-size: 0.8rem;
  color: var(--text-muted);
  text-transform: uppercase;
  letter-spacing: 0.08em;
}

.detail-list {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.detail-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 18px;
  padding: 20px 18px;
  border-radius: 20px;
  background: rgba(255, 255, 255, 0.8);
  border: 1px solid rgba(99, 102, 241, 0.08);
}

.detail-main {
  display: flex;
  align-items: center;
  gap: 14px;
}

.detail-type {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 62px;
  height: 32px;
  padding: 0 10px;
  border-radius: 999px;
  font-size: 0.75rem;
  font-weight: 700;
}

.detail-type.income {
  background: rgba(16, 185, 129, 0.12);
  color: #047857;
}

.detail-type.expense {
  background: rgba(239, 68, 68, 0.12);
  color: #b91c1c;
}

.detail-main h3 {
  margin-bottom: 4px;
}

.detail-meta,
.detail-description {
  color: var(--text-muted);
  font-size: 0.92rem;
}

.detail-right {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 8px;
}

.amount {
  font-size: 1.1rem;
}

.amount.income {
  color: #047857;
}

.amount.expense {
  color: #b91c1c;
}

.detail-actions {
  display: flex;
  gap: 8px;
}

.mini-btn {
  border: 1px solid rgba(99, 102, 241, 0.16);
  background: rgba(255, 255, 255, 0.7);
  color: var(--text);
  border-radius: 999px;
  padding: 0.45rem 0.8rem;
  cursor: pointer;
}

.mini-btn.danger {
  border-color: rgba(239, 68, 68, 0.2);
  color: #b91c1c;
}

@media (max-width: 700px) {
  .section-header {
    flex-direction: column;
    align-items: flex-start;
  }

  .detail-item {
    flex-direction: column;
    align-items: flex-start;
  }

  .detail-right {
    width: 100%;
    align-items: flex-start;
  }

  .summary-row {
    grid-template-columns: 1fr;
  }
}
</style>
