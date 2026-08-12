<template>
  <div class="page-shell">
    <div class="page-card">
      <div class="page-card-inner">
        <div class="section-header">
          <div>
            <p class="eyebrow">新增明细</p>
            <h1>{{ isEdit ? '编辑明细' : '新增账本明细' }}</h1>
            <p class="description">记录一次收入或支出，方便后续对账和分析。</p>
          </div>
        </div>

        <form class="ledger-form" @submit.prevent="handleSubmit">
          <div class="field-row two-col">
            <label class="field">
              <span>类型</span>
              <select v-model="form.type">
                <option value="expense">支出</option>
                <option value="income">收入</option>
              </select>
            </label>

            <label class="field">
              <span>分类</span>
              <input v-model="form.category" type="text" placeholder="例如：餐饮、工资" required />
            </label>
          </div>

          <div class="field-row two-col">
            <label class="field">
              <span>金额</span>
              <input v-model.number="form.amount" type="number" min="0.01" step="0.01" placeholder="0.00" required />
            </label>

            <label class="field">
              <span>货币</span>
              <select v-model="form.currency">
                <option value="CNY">CNY</option>
                <option value="USD">USD</option>
                <option value="EUR">EUR</option>
              </select>
            </label>
          </div>

          <div class="field-row two-col">
            <label class="field">
              <span>发生时间</span>
              <input v-model="form.occurred_at" type="datetime-local" required />
            </label>

            <label class="field">
              <span>商户</span>
              <input v-model="form.merchant" type="text" placeholder="例如：超市、公司" />
            </label>
          </div>

          <label class="field">
            <span>备注</span>
            <textarea v-model="form.description" rows="4" placeholder="补充说明"></textarea>
          </label>

          <div class="form-actions">
            <button type="button" class="btn-secondary" @click="handleCancel">取消</button>
            <button type="submit" class="btn-primary" :disabled="submitting">
              {{ submitting ? '保存中...' : (isEdit ? '更新明细' : '新增明细') }}
            </button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed, onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import request from '@/utils/request'
import { ElMessage } from 'element-plus'

const route = useRoute()
const router = useRouter()
const ledgerId = computed(() => route.params.ledgerId)
const editId = computed(() => route.query.edit)
const isEdit = computed(() => !!editId.value)

const submitting = ref(false)
const form = ref({
  type: 'expense',
  category: '',
  amount: '',
  currency: 'CNY',
  occurred_at: '',
  merchant: '',
  description: '',
})

const formatDateTimeLocal = (value) => {
  if (!value) return ''
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return ''
  const pad = (num) => String(num).padStart(2, '0')
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`
}

const loadDetail = async () => {
  if (!editId.value) return

  try {
    const data = await request.get(`/ledgers/${ledgerId.value}/details/${editId.value}`)
    form.value = {
      type: data.type || 'expense',
      category: data.category || '',
      amount: data.amount ?? '',
      currency: data.currency || 'CNY',
      occurred_at: formatDateTimeLocal(data.occurred_at),
      merchant: data.merchant || '',
      description: data.description || '',
    }
  } catch (error) {
    ElMessage.error('无法加载明细信息')
    router.back()
  }
}

const handleCancel = () => {
  router.push(`/ledgers/${ledgerId.value}`)
}

const handleSubmit = async () => {
  if (!form.value.category.trim()) {
    ElMessage.error('请填写分类')
    return
  }
  if (!form.value.amount || Number(form.value.amount) <= 0) {
    ElMessage.error('金额必须大于 0')
    return
  }
  if (!form.value.occurred_at) {
    ElMessage.error('请填写发生时间')
    return
  }

  submitting.value = true

  try {
    const payload = {
      type: form.value.type,
      category: form.value.category.trim(),
      amount: Number(form.value.amount),
      currency: form.value.currency,
      occurred_at: new Date(form.value.occurred_at).toISOString(),
      merchant: form.value.merchant.trim(),
      description: form.value.description.trim(),
    }

    if (isEdit.value) {
      await request.put(`/ledgers/${ledgerId.value}/details/${editId.value}`, payload)
      ElMessage.success('明细更新成功')
    } else {
      await request.post(`/ledgers/${ledgerId.value}/details`, payload)
      ElMessage.success('明细新增成功')
    }

    router.push(`/ledgers/${ledgerId.value}`)
  } catch (error) {
    // 交给拦截器统一提示
  } finally {
    submitting.value = false
  }
}

onMounted(async () => {
  await loadDetail()
})
</script>

<style scoped>
.ledger-form {
  display: flex;
  flex-direction: column;
  gap: 14px;
  max-width: 760px;
}

.field-row {
  display: grid;
  gap: 14px;
}

.two-col {
  grid-template-columns: repeat(2, minmax(0, 1fr));
}

.field span {
  display: block;
  margin-bottom: 6px;
  color: var(--text-muted);
}

.field input,
.field select,
.field textarea {
  width: 100%;
  padding: 10px 12px;
  border-radius: 10px;
  border: 1px solid #e5e7eb;
}

.form-actions {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  margin-top: 8px;
}

@media (max-width: 700px) {
  .two-col {
    grid-template-columns: 1fr;
  }
}
</style>
