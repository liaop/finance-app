<template>
  <div class="page-shell">
    <div class="page-card">
      <div class="page-card-inner">
        <div class="section-header">
          <div>
            <p class="eyebrow">新建账本</p>
            <h1>创建新的账本</h1>
            <p class="description">填写账本名称及货币类型，创建并开始管理收支。</p>
          </div>
        </div>

        <form class="ledger-form" @submit.prevent="handleSubmit">
          <label class="field">
            <span>账本名称</span>
            <input v-model="name" type="text" placeholder="例如：家庭账本" required />
          </label>

          <label class="field">
            <span>货币</span>
            <select v-model="currency">
              <option value="CNY">CNY</option>
              <option value="USD">USD</option>
              <option value="EUR">EUR</option>
            </select>
          </label>

          <label class="field">
            <span>描述（可选）</span>
            <textarea v-model="description" rows="4" placeholder="描述账本用途"></textarea>
          </label>

          <div class="form-actions">
            <button type="button" class="btn-secondary" @click="handleCancel">取消</button>
            <button type="submit" class="btn-primary" :loading="submitting" :disabled="submitting">
              {{ submitting ? '创建中...' : '创建账本' }}
            </button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import request from '@/utils/request'
import { ElMessage } from 'element-plus'

const router = useRouter()

const name = ref('')
const currency = ref('CNY')
const description = ref('')
const submitting = ref(false)

const handleCancel = () => {
  router.back()
}

const handleSubmit = async () => {
  if (!name.value.trim()) {
    ElMessage.error('请填写账本名称')
    return
  }

  submitting.value = true

  try {
    const payload = {
      name: name.value.trim(),
      currency: currency.value,
      description: description.value.trim(),
    }
    await request.post('/ledgers', payload)
    ElMessage.success('账本已创建')
    router.push('/dashboard')
  } catch (err) {
    // 错误由 request 拦截器处理并提示
    console.error(err)
  } finally {
    submitting.value = false
  }
}
</script>

<style scoped>
.ledger-form {
  display: flex;
  flex-direction: column;
  gap: 14px;
  max-width: 680px;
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
  border-radius: 8px;
  border: 1px solid #e5e7eb;
}
.form-actions {
  display: flex;
  gap: 12px;
  justify-content: flex-end;
  margin-top: 8px;
}
</style>
