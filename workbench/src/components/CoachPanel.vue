<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { renderAnswer } from '../markdown.js'
import { readNdjson } from '../coach-stream.js'
import {
  buildRequestHistory,
  historyStorageKey,
  loadCoachHistory,
  saveCoachHistory,
} from '../coach-history.js'

const props = defineProps({
  exercise: { type: Object, required: true },
  activeFile: { type: String, default: '' },
  flowStep: { type: String, default: 'read' },
  status: { type: String, default: 'todo' },
  consoleLogs: { type: Array, default: () => [] },
  ensureSaved: { type: Function, default: async () => true },
})

const stepLabels = {
  read: '读知识索引',
  task: '找任务',
  code: '改代码',
  check: '预览自检',
  answer: '答理解题',
  accept: '对验收单',
}
const statusLabels = { todo: '未开始', doing: '在做', done: '已通过', review: '待复习' }
const baseQuestions = ['这一步要做什么？', '这里为什么这样写？', '容易踩什么坑？']

const messages = ref([])
const question = ref('')
const asking = ref(false)
const askError = ref('')
const liveText = ref('')
const liveStatus = ref('')
const statusInfo = ref(null)
const statusError = ref('')
const listEl = ref(null)
const inputEl = ref(null)
let messageId = 0
let storageKey = ''
let askController = null

const ready = computed(() => Boolean(statusInfo.value?.ready))
const errorLogs = computed(() =>
  props.consoleLogs.filter((log) => log?.level === 'error').slice(-3),
)
const quickQuestions = computed(() => {
  const list = [...baseQuestions]
  if (errorLogs.value.length > 0) list.push('这个报错怎么回事？')
  return list
})
const lastMessageId = computed(() => {
  const list = messages.value
  return list.length > 0 ? list[list.length - 1].id : 0
})

function getStorage() {
  try {
    return window.localStorage
  } catch {
    return null
  }
}

function scrollBottom() {
  nextTick(() => {
    if (listEl.value) listEl.value.scrollTop = listEl.value.scrollHeight
  })
}

async function loadStatus() {
  statusError.value = ''
  try {
    const response = await fetch('/api/coach/status')
    const data = await response.json().catch(() => ({}))
    if (!response.ok) throw new Error(data.error || '读取讲解配置失败')
    statusInfo.value = data
  } catch (error) {
    statusError.value = error.message || '读取讲解配置失败'
  }
}

async function submit() {
  const text = question.value.trim()
  if (!text || asking.value || !ready.value) return
  asking.value = true
  askError.value = ''
  const history = buildRequestHistory(messages.value)
  const userMessage = { id: ++messageId, role: 'user', text }
  const controller = new AbortController()
  askController = controller
  try {
    const saved = await props.ensureSaved?.()
    if (saved === false) {
      throw new Error('当前修改还没有保存成功，请先处理保存问题再提问。')
    }
    messages.value.push(userMessage)
    question.value = ''
    liveText.value = ''
    liveStatus.value = '正在准备…'
    scrollBottom()
    const response = await fetch('/api/coach/ask/stream', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal: controller.signal,
      body: JSON.stringify({
        track: props.exercise.track,
        slug: props.exercise.slug,
        question: text,
        history,
        activeFile: props.activeFile,
        consoleLogs: props.consoleLogs.slice(-30).map((log) => ({
          level: log.level,
          text: log.text,
        })),
      }),
    })
    if (!response.ok) {
      const data = await response.json().catch(() => ({}))
      throw new Error(data.error || '讲解失败')
    }
    const data = await readNdjson(response, (event) => {
      if (event.type === 'status') {
        liveStatus.value = String(event.text || '')
        scrollBottom()
      } else if (event.type === 'delta') {
        liveText.value += String(event.text || '')
        scrollBottom()
      } else if (event.type === 'reset') {
        liveText.value = ''
        scrollBottom()
      }
    })
    messages.value.push({
      id: ++messageId,
      role: 'assistant',
      text: data.answer || '',
      sources: Array.isArray(data.sources) ? data.sources : [],
      warnings: Array.isArray(data.warnings) ? data.warnings : [],
      suggestions: Array.isArray(data.suggestions) ? data.suggestions : [],
    })
    scrollBottom()
  } catch (error) {
    const index = messages.value.findIndex((message) => message.id === userMessage.id)
    if (index >= 0) messages.value.splice(index, 1)
    if (!question.value.trim()) question.value = text
    askError.value =
      error?.name === 'AbortError' || controller.signal.aborted
        ? '已停止本次提问'
        : error.message || '讲解失败'
  } finally {
    if (askController === controller) askController = null
    asking.value = false
    liveText.value = ''
    liveStatus.value = ''
    scrollBottom()
    inputEl.value?.focus()
  }
}

function stopAsk() {
  askController?.abort()
}

function clearHistory() {
  if (asking.value) return
  messages.value = []
  messageId = 0
  askError.value = ''
  saveCoachHistory(getStorage(), storageKey, [])
}

function quickAsk(text) {
  question.value = text
  submit()
}

onMounted(() => {
  storageKey = historyStorageKey(props.exercise)
  const saved = loadCoachHistory(getStorage(), storageKey)
  messages.value = saved
  messageId = saved.reduce(
    (max, message) => Math.max(max, Number.isInteger(message.id) ? message.id : 0),
    0,
  )
  loadStatus()
})

watch(
  messages,
  (value) => {
    if (!storageKey) return
    saveCoachHistory(getStorage(), storageKey, value)
  },
  { deep: true },
)

onBeforeUnmount(() => {
  askController?.abort()
})
</script>

<template>
  <aside class="coach-panel" aria-label="智能讲解">
    <header class="coach-head">
      <div class="coach-head-main">
        <strong>智能讲解</strong>
        <p class="coach-sub">{{ exercise.cardNumber }} {{ exercise.cardTitle }}</p>
      </div>
      <div class="coach-head-side">
        <span
          v-if="statusInfo && !statusInfo.ready"
          class="coach-badge warn"
        >未配置</span>
        <span v-else-if="statusInfo?.ready" class="coach-badge">已就绪</span>
        <button
          v-if="messages.length"
          type="button"
          class="coach-refresh"
          :disabled="asking"
          @click="clearHistory"
        >
          清空
        </button>
        <button
          type="button"
          class="coach-refresh"
          :disabled="asking"
          @click="loadStatus"
        >
          刷新配置
        </button>
      </div>
    </header>

    <p v-if="statusError" class="coach-error">{{ statusError }}</p>
    <div v-else-if="statusInfo && !statusInfo.ready" class="coach-config">
      <p>在本地配置模型和 zx 接口后即可提问，回答会以知识卡为依据。</p>
      <p class="coach-config-path">{{ statusInfo.configPath }}</p>
      <p v-if="statusInfo.missing?.length" class="coach-config-missing">
        缺少：{{ statusInfo.missing.join('、') }}
      </p>
      <button type="button" class="coach-quick-btn" @click="loadStatus">
        重新读取配置
      </button>
    </div>

    <div class="coach-context">
      <span>步骤：{{ stepLabels[flowStep] || flowStep }}</span>
      <span>进度：{{ statusLabels[status] || status }}</span>
      <span v-if="activeFile">文件：{{ activeFile }}</span>
      <span v-if="errorLogs.length">会带上 {{ errorLogs.length }} 条报错</span>
    </div>

    <div ref="listEl" class="coach-messages">
      <div v-if="!messages.length" class="coach-empty">
        <p>直接问。讲解会以当前知识卡为主干，按需要搜索前置和关联卡片，再回到本题。</p>
        <div class="coach-quick">
          <button
            v-for="item in quickQuestions"
            :key="item"
            type="button"
            class="coach-quick-btn"
            :disabled="!ready || asking"
            @click="quickAsk(item)"
          >
            {{ item }}
          </button>
        </div>
      </div>

      <article
        v-for="message in messages"
        :key="message.id"
        class="coach-msg"
        :class="message.role"
      >
        <div class="coach-msg-role">{{ message.role === 'user' ? '我' : '讲解' }}</div>
        <div v-if="message.role === 'user'" class="coach-msg-text">{{ message.text }}</div>
        <div v-else class="coach-msg-text markdown" v-html="renderAnswer(message.text)"></div>
        <div v-if="message.warnings?.length" class="coach-warnings">
          <p v-for="(warning, index) in message.warnings" :key="index">{{ warning }}</p>
        </div>
        <div v-if="message.sources?.some((source) => source.cited)" class="coach-sources">
          <span class="coach-sources-label">依据卡片</span>
          <a
            v-for="source in message.sources.filter((item) => item.cited)"
            :key="source.rid"
            :href="source.url"
            target="_blank"
            rel="noopener noreferrer"
            :title="source.name"
          >
            {{ source.cardNumber || source.name }}{{ source.role === 'anchor' ? '（本题）' : '' }}{{ source.truncated ? '（节选）' : '' }}
          </a>
        </div>
        <div
          v-if="message.role === 'assistant' && !asking && message.id === lastMessageId && message.suggestions?.length"
          class="coach-quick coach-followups"
        >
          <button
            v-for="item in message.suggestions"
            :key="item"
            type="button"
            class="coach-quick-btn"
            :disabled="!ready"
            @click="quickAsk(item)"
          >
            {{ item }}
          </button>
        </div>
      </article>

      <article v-if="asking" class="coach-msg assistant streaming">
        <div class="coach-msg-role">讲解</div>
        <div v-if="liveStatus" class="coach-asking">{{ liveStatus }}</div>
        <div v-if="liveText" class="coach-msg-text markdown" v-html="renderAnswer(liveText)"></div>
      </article>
    </div>

    <p v-if="askError" class="coach-error">{{ askError }}</p>

    <form class="coach-form" @submit.prevent="submit">
      <textarea
        ref="inputEl"
        v-model="question"
        rows="2"
        placeholder="问一个关于这个知识点的问题…"
        aria-label="向讲解提问"
        :disabled="!ready || asking"
        @keydown.enter.exact.prevent="submit"
      ></textarea>
      <button
        v-if="asking"
        type="button"
        class="btn"
        @click="stopAsk"
      >
        停止
      </button>
      <button
        type="submit"
        class="btn primary"
        :disabled="!ready || asking || !question.trim()"
      >
        {{ asking ? '讲解中…' : '提问' }}
      </button>
    </form>
  </aside>
</template>
