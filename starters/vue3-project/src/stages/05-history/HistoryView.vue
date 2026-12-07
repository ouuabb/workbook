<script setup>
/**
 * 阶段 05-history · 请求历史
 *
 * 本文件职责：历史页：query 方法筛选、重放、清空。
 * 本阶段目标：记录最近请求，支持按方法筛选、重放和清空。
 * 关键知识点：Setup Store、数组上限、query 同步、编程式导航
 * 阅读顺序：history.js → HistoryView.vue
 *
 * 阅读提示：先看阶段 README，再顺着本文件的注释和数据流读；不要只看最后的模板。 *
 * 对应 zx 笔记（知识点说明优先引用这些笔记）：
 * - [Vue 3 的 watch 是什么](https://cordis.234.wiki/notes/332e6f29-a0d9-4ec8-95c2-9da024c088a6)
 * - [Vue 3 的 computed 是什么](https://cordis.234.wiki/notes/f8789082-9c03-4e60-a5cc-1e33f30816d1)
 *
 */

/*
 * 知识卡片（会重复出现）
 *
 * computed 用来派生“过滤后的列表”，不要在模板里写复杂过滤。
 * 数组筛选依赖 entries 和 method；这两个值变了，computed 才重新计算。
 * 清空历史是 action 的职责，不是页面临时改数组。
 */

import { computed, onMounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { storeToRefs } from 'pinia'
import { useHistoryStore } from './history.js'
import { useToast } from '../07-feedback/useToast.js'
import { formatTime, statusClass } from '../02-workbench/format.js'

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
