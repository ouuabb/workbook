<script setup>
/**
 * 阶段 05-history · 请求历史
 *
 * 本文件职责：历史页：query 方法筛选、重放、清空。
 * 本阶段目标：记录最近请求，支持按方法筛选、重放和清空。
 * 关键知识点：Setup Store、数组上限、query 同步、编程式导航
 * 阅读顺序：history.js → HistoryView.vue
 *
 * 练习版：列表模板、method 选项、query 骨架已给好；筛选/同步/重放/清空留成 TODO。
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

/*
 * ────────────────────────────────────────────────────────────
 * 练习指导 · 阶段 05（输入 / 输出 / 验收 / 常见错误）
 * ────────────────────────────────────────────────────────────
 * 本页练什么：把“筛选条件”放进地址栏，再用 computed 派生列表；重放用 query 传参。
 *
 * 本页输入：route.query.method（'all' 或某个 HTTP 方法）；history store 的 entries。
 * 本页输出：过滤后的列表、地址栏 method 参数、跳回工作台的 replay 链接、清空后的空列表。
 *
 * 已给好的结构：
 *   - method ref 的初始值、methods 常量、模板里的 select 与列表；
 *   - storeToRefs 出来的 entries；
 *   - 两个 watch 与 onMounted 的骨架（回调待补）。
 *
 * 你要补的 5 个位置：
 *   1. filtered 的 computed getter：method 为 'all' 返回 entries.value，
 *      否则 filter(entry => entry.method === method.value)；
 *      现在返回全部只是占位。
 *   2. watch(() => route.query.method, ...)：把地址栏值同步进 method ref（空则 'all'）。
 *   3. watch(method, ...)：用 router.replace 把 method 写回 query；
 *      'all' 时写成 undefined，避免地址栏出现 ?method=all。
 *   4. replay(entry)：router.push({ name: 'home', query: { replay: entry.id } })；
 *   5. clear()：先判断 entries 是否为空 → confirm → historyStore.clear() → toast。
 *
 * 验收：
 *   - 默认显示全部；下拉切到 GET，列表只剩 GET，地址栏出现 ?method=GET；
 *   - 刷新后筛选保持；后退/前进能跟着 query 变；
 *   - 点“重放”回到工作台，URL 带 ?replay=...，草稿被填回（阶段 02 的 loadReplay）；
 *   - 清空后显示“还没有历史…”，刷新也不会复活。
 *
 * 常见错误：
 *   - method 初值没读 query，刷新后筛选丢失；
 *   - 两个 watch 互写造成循环（写 query 前先比较当前值）；
 *   - 用 entry.method === method（少了 .value）；
 *   - 清空只改本地数组，没走 store action，localStorage 残留。
 *
 * 参考版：starters/vue3-project/src/stages/05-history/HistoryView.vue
 * ────────────────────────────────────────────────────────────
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

// TODO 阶段 05：按 method 过滤 entries。
// 输入：entries.value、method.value；输出：Array<entry>。
const filtered = computed(() => {
  return entries.value
})

// TODO 阶段 05：地址栏 → method。刷新和前进/后退时都要恢复筛选。
watch(
  () => route.query.method,
  (value) => {
    // method.value = String(value || 'all')
  },
)

// TODO 阶段 05：method → 地址栏。用 replace，'all' 不写进 query。
watch(method, (value) => {
  // router.replace({ query: { ...route.query, method: value === 'all' ? undefined : value } })
})

// 首次进入先读 query；这一行已写好。
onMounted(() => {
  method.value = String(route.query.method || 'all')
})

// TODO 阶段 05：重放。
// 输入：entry；输出：无返回值。跳到 home，把 id 放进 query.replay。
function replay(entry) {
  // 在这里实现
}

// TODO 阶段 05：清空历史。
// 输入：无；输出：无返回值。
function clear() {
  // 在这里实现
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
