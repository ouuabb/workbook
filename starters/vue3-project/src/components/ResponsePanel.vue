<script setup>
import { computed, inject } from 'vue'
import AppPanel from './AppPanel.vue'
import { prettyBody, statusClass } from '../utils/format'

const props = defineProps({
  loading: Boolean,
  error: { type: String, default: '' },
  response: { type: Object, default: null },
  elapsed: { type: Number, default: 0 },
})

// 这里 inject 的是 App.vue provide 出来的设置 store。
// 组件不需要逐层接 props，就能读到全局的“紧凑模式”。
const appSettings = inject('appSettings', { compact: false })

const body = computed(() => prettyBody(props.response?.body))
const status = computed(() => props.response?.status)
</script>

<template>
  <AppPanel :class="{ compact: appSettings.compact }">
    <template #header>
      <h2>响应</h2>
    </template>
    <template #actions>
      <span v-if="response" class="response-status">
        <strong :class="statusClass(status)">{{ status }} {{ response.statusText }}</strong>
        <span>{{ elapsed }} ms</span>
      </span>
    </template>

    <p v-if="loading" class="hint">请求中……可以点“停止”取消。</p>
    <div v-else-if="error" class="error-box">{{ error }}</div>
    <template v-else-if="response">
      <div class="response-status">
        <span>Content-Type</span>
        <code>{{ response.headers['content-type'] || '未返回' }}</code>
      </div>
      <pre class="code">{{ body || '（空响应体）' }}</pre>
    </template>
    <p v-else class="empty">还没有发送请求。</p>

    <template v-if="response" #footer>
      <details>
        <summary class="hint">查看响应头</summary>
        <pre class="code">{{ JSON.stringify(response.headers, null, 2) }}</pre>
      </details>
    </template>
  </AppPanel>
</template>
