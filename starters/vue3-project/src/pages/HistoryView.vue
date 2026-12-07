<script setup>
import { computed, onMounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { storeToRefs } from 'pinia'
import { useHistoryStore } from '../stores/history'
import { useToast } from '../composables/useToast'
import { formatTime, statusClass } from '../utils/format'

const route = useRoute()
const router = useRouter()
const toast = useToast()
const historyStore = useHistoryStore()
const { entries } = storeToRefs(historyStore)

const method = ref(String(route.query.method || 'all'))
const methods = ['all', 'GET', 'POST', 'PUT', 'PATCH', 'DELETE']

const filtered = computed(() => {
  if (method.value === 'all') return entries.value
  return entries.value.filter((entry) => entry.method === method.value)
})

watch(
  () => route.query.method,
  (value) => {
    method.value = String(value || 'all')
  },
)

watch(method, (value) => {
  router.replace({
    query: {
      ...route.query,
      method: value === 'all' ? undefined : value,
    },
  })
})

onMounted(() => {
  method.value = String(route.query.method || 'all')
})

function replay(entry) {
  router.push({ name: 'home', query: { replay: entry.id } })
}

function clear() {
  if (!entries.value.length) return
  if (!window.confirm('清空全部历史记录？')) return
  historyStore.clear()
  toast.show('历史已清空')
}
</script>

<template>
  <div class="page-head">
    <h1>历史</h1>
    <p class="lead">每次成功收到响应后记录一条；点“重放”会带回工作台。</p>
  </div>

  <div class="toolbar">
    <label>
      方法
      <select v-model="method" class="select">
        <option v-for="item in methods" :key="item" :value="item">
          {{ item === 'all' ? '全部' : item }}
        </option>
      </select>
    </label>
    <span class="hint">{{ filtered.length }} 条</span>
    <button class="btn secondary" type="button" @click="clear">清空历史</button>
  </div>

  <ul v-if="filtered.length" class="list">
    <li v-for="entry in filtered" :key="entry.id" class="list-item">
      <div class="list-main">
        <span class="list-title">
          <span class="method-tag">{{ entry.method }}</span>
          {{ entry.url }}
        </span>
        <span class="list-meta">
          <span :class="statusClass(entry.status)">{{ entry.status || '—' }}</span>
          · {{ entry.elapsed }} ms · {{ formatTime(entry.at) }}
        </span>
      </div>
      <div class="list-side">
        <button class="btn ghost" type="button" @click="replay(entry)">重放</button>
      </div>
    </li>
  </ul>
  <p v-else class="empty">还没有历史。先去工作台发一个请求。</p>
</template>
