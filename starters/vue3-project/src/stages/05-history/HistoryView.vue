<script setup>
/**
 * 阶段 05-history · 请求历史
 *
 * 【本文件在教什么】
 * 1. 和集合页同一套“URL 即筛选状态”的同步套路，但筛选值只有 6 种（all + 5 个方法），
 *    所以可以直接用 `<select>`，体会“同一套模式换个控件”。
 * 2. 重放（replay）为什么只传 id：URL 里放 `?replay=run-xxxx`，
 *    工作台再去历史里找到完整记录。这样 URL 短、可分享、刷新不丢，也不会把整段 body 塞进地址栏。
 * 3. 筛选用 computed，不用 watch：派生数据不需要副作用；只有“同步到 URL”才需要 watch。
 *
 * 【API 最小用法】
 *   const { entries } = storeToRefs(historyStore)                 // 只解构 state/getter
 *   const method = ref(String(route.query.method || 'all'))       // 'all' 表示不筛选
 *   const filtered = computed(() => method.value === 'all' ? entries.value : entries.value.filter(...))
 *   watch(() => route.query.method, (v) => { method.value = String(v || 'all') })   // URL → 控件
 *   watch(method, (v) => router.replace({ query: { ...route.query, method: v === 'all' ? undefined : v } })) // 控件 → URL
 *   router.push({ name: 'home', query: { replay: entry.id } })    // 重放：编程式导航
 *
 * 【在本项目的数据流】
 *   工作台每收到一次响应 → history.record() → entries 头部多一条
 *     → 本页 storeToRefs 拿到 entries → filtered 按 method 过滤 → 列表渲染
 *     → 点“重放”：router.push({ name: 'home', query: { replay: id } })
 *     → HomeView 监听 route.query.replay，从历史里找回记录、把 method/url/params 等填回工作台
 *   筛选：select 改变 method → watch 写回 `?method=GET` → 刷新/前进后退都能还原
 *   清空：confirm → history.clear() → 列表立刻变空（computed 依赖 entries，自动重算）
 *
 * 【常见错误】
 *   1. 把 entry 整个放进 query：`query: { entry }` 会被序列化成 `[object Object]`，
 *      而且大量数据塞 URL 会超出长度限制。传 id，让接收方自己查。
 *   2. 重放用 router.replace：用户点完重放再按“后退”回不到历史页；这里用 push，保留来源。
 *   3. 筛选改用 push：每换一次下拉就多一条历史，后退要按很多次；用 replace。
 *   4. `route.query.method` 当成 string 直接用：它可能是 undefined 或数组；这里统一 `String(value || 'all')`。
 *   5. 忘记处理 'all' 的写回：`method=all` 会出现在地址栏里，虽然能用，但 URL 不干净；
 *      这里把 all 映射成 undefined，键直接消失。
 *   6. 对空历史点“清空”仍弹确认框：先 `if (!entries.value.length) return`，避免无意义打扰。
 *   7. 在 v-for 里用 index 作 key：历史会不断在头部插入新记录，用 index 会让 DOM 复用到错误行。
 *   8. 直接 `const { entries } = historyStore`：entries 变成普通数组快照，新记录不会出现；
 *      必须用 storeToRefs。
 *
 * 【阅读顺序】
 *   history.js（数据结构与上限）→ 本文件（筛选同步 + 重放）
 *   → 02-workbench/HomeView.vue 的 loadReplay / watch(replay)（接收端怎么还原）
 *   → 03-collections/CollectionsView.vue（同一套 query 同步的另一个例子）。
 *
 * 【对应 zx 笔记】
 *   - [Vue 3 的 watch 是什么](https://cordis.234.wiki/notes/332e6f29-a0d9-4ec8-95c2-9da024c088a6)
 *   - [Vue 3 的 computed 是什么](https://cordis.234.wiki/notes/f8789082-9c03-4e60-a5cc-1e33f30816d1)
 *   - [Pinia 官方文档：State / Getters / Actions](https://pinia.vuejs.org/core-concepts/)
 *   - [Vue Router 官方文档](https://router.vuejs.org/zh/)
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
// 只解构 state；action（clear）仍通过 historyStore 调用。
const { entries } = storeToRefs(historyStore)

// 初值来自地址栏：直接带 ?method=POST 打开时，下拉框应该已经选中 POST。
// 'all' 是本地约定的“不筛选”，不是路由里的值（写回 URL 时会被映射成 undefined）。
const method = ref(String(route.query.method || 'all'))
const methods = ['all', 'GET', 'POST', 'PUT', 'PATCH', 'DELETE']

// 派生列表：method 为 all 时直接返回原数组（不复制），否则过滤。
// 返回原数组的好处是“没有筛选”时列表引用不变，不会产生无谓的重渲染。
const filtered = computed(() => {
  if (method.value === 'all') return entries.value
  return entries.value.filter((entry) => entry.method === method.value)
})

// URL → 控件：浏览器后退、手动改地址栏、外部链接进来时，都要让下拉框跟上。
watch(
  () => route.query.method,
  (value) => {
    method.value = String(value || 'all')
  },
)

// 控件 → URL：换下拉时用 replace，避免每个选项都压一条历史记录。
watch(method, (value) => {
  router.replace({
    query: {
      // 展开原 query 再覆盖 method，防止把别处的参数冲掉。
      ...route.query,
      // all 不进 URL：`|| undefined` 时 Vue Router 会把这个键删掉。
      method: value === 'all' ? undefined : value,
    },
  })
})

// 挂载后再同步一次：keep-alive 恢复、或挂载前路由已变化时，保证控件和地址栏一致。
onMounted(() => {
  method.value = String(route.query.method || 'all')
})

function replay(entry) {
  // 只把 id 交给工作台，具体怎么还原由 HomeView 决定。
  // 这样“重放”和“历史记录结构”解耦：以后历史里多存字段，也不用改这里。
  router.push({ name: 'home', query: { replay: entry.id } })
}

function clear() {
  // 空历史时不必弹确认框，直接返回。
  if (!entries.value.length) return
  if (!window.confirm('清空全部历史记录？')) return
  // 真正改数据的是 store 的 action；页面只负责确认和提示。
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
      <!-- v-model="method"：选中项直接写回 ref；它的变化会触发上面的 watch 写回 URL。 -->
      <select v-model="method" class="select">
        <option v-for="item in methods" :key="item" :value="item">
          <!-- URL 里不出现 all，但界面上要显示中文“全部”。 -->
          {{ item === 'all' ? '全部' : item }}
        </option>
      </select>
    </label>
    <!-- 显示过滤后的条数，而不是总数：让用户知道筛选真的生效了。 -->
    <span class="hint">{{ filtered.length }} 条</span>
    <button class="btn secondary" type="button" @click="clear">清空历史</button>
  </div>

  <!-- 有记录才渲染列表，没有则给一条“去哪开始”的提示。 -->
  <ul v-if="filtered.length" class="list">
    <!-- key 用历史 id（uid('run') 生成），新记录从头部插入也不会复用错行。 -->
    <li v-for="entry in filtered" :key="entry.id" class="list-item">
      <div class="list-main">
        <span class="list-title">
          <!-- method-tag 只是样式标签，不参与逻辑。 -->
          <span class="method-tag">{{ entry.method }}</span>
          <!-- 这里展示的是保存时的草稿 URL，可能还带着 {{baseUrl}} 占位符。 -->
          {{ entry.url }}
        </span>
        <span class="list-meta">
          <!-- status 为 0（例如被取消、没有响应）时显示“—”，同时 statusClass(0) 返回空串，不会上色。 -->
          <span :class="statusClass(entry.status)">{{ entry.status || '—' }}</span>
          · {{ entry.elapsed }} ms · {{ formatTime(entry.at) }}
        </span>
      </div>
      <div class="list-side">
        <!-- 把整条记录传进 replay()，但函数里只取 entry.id。 -->
        <button class="btn ghost" type="button" @click="replay(entry)">重放</button>
      </div>
    </li>
  </ul>
  <p v-else class="empty">还没有历史。先去工作台发一个请求。</p>
</template>
