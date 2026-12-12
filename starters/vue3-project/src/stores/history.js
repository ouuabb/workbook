/**
 * 本文件教什么：
 *   1. Pinia 的 Options Store：state / getters / actions 三个选项，和 setup store 对照。
 *   2. `$patch` 一次修改多个 state 字段；`$subscribe` 由 index.js 的持久化插件统一监听。
 *   3. getter 的缓存：filtered / stats 只在 entries 或 filters 变化时重算。
 * API / 语法最小用法：
 *   ```js
 *   export const useHistoryStore = defineStore('history', {
 *     state: () => ({ entries: [], filters: { method: 'ALL', keyword: '' } }),
 *     getters: { filtered: (state) => ... },
 *     actions: { add(input) { this.entries.unshift(input); this.trim() } },
 *   })
 *   ```
 * 在数据流里起什么作用：
 *   每次发送成功后，runner 调 `add()` 把 SendResult 浓缩成一条 HistoryEntry 写进来；
 *   HistoryView 读 `filtered` 渲染列表、读 `stats` 做统计，重放时再走一次发送。
 *   持久化插件把 state 写进 `vue3-console:history`，并在创建时调用 `hydrate()`。
 * 常见错误：
 *   1. 在 getter 里改 state（getter 是派生值，只读）。
 *   2. 用普通解构拿 entries/filters，必须 `storeToRefs`。
 *   3. 忘记按 historyLimit 截断，localStorage 越写越大。
 *   4. 过滤时不做小写归一，关键字 `POST` 找不到 `post`。
 * 相关文件：
 *   src/composables/useRequestRunner.js（写入方）、src/stores/settings.js（historyLimit 来源）、
 *   src/views/HistoryView.vue（读列表、过滤、重放、清空）、src/stores/index.js（持久化插件）。
 * 阅读顺序：
 *   stores/index.js → stores/settings.js → stores/collections.js → stores/environments.js
 *   → stores/history.js。
 */

import { defineStore } from 'pinia'

import { uid } from '@/utils/id'
import { useSettingsStore } from '@/stores/settings'

// 历史列表的硬上限，避免用户把 historyLimit 改成极大值后把 localStorage 撑爆。
const HARD_LIMIT = 500

/**
 * 历史记录 store。
 *
 * 为什么这里用 Options Store，而不是像 collections 一样用 setup store：
 * - 历史的状态形状固定，getters 都是纯派生，actions 也少；
 * - Options Store 能直接展示 state / getters / actions 三段，适合和 setup store 对照阅读；
 * - Pinia 两种写法并存是官方支持的能力，不是过渡写法。
 */
export const useHistoryStore = defineStore('history', {
  state: () => ({
    // @impl VUE3-2.3.1 这里实现了 ref 与 reactive 的选型：entries 会被整体替换、清空、截断；
    // 在 Options Store 里它对应 state 的一个字段，Pinia 会把它变成响应式。
    entries: [],
    // 筛选条件形状固定，和集合一起放在 state 里；这里不再区分 ref/reactive，
    // 因为 Options Store 的 state 本身就是响应式对象。
    filters: { method: 'ALL', keyword: '' },
  }),

  getters: {
    /**
     * @impl VUE3-3.1.2 这里实现了 computed 的缓存：filtered 只依赖 entries 与 filters，
     * 页面重渲染不会重新过滤整个列表；getter 的参数是 state，不是 this。
     */
    filtered(state) {
      const method = state.filters.method
      const keyword = state.filters.keyword.trim().toLowerCase()
      if (method === 'ALL' && !keyword) return state.entries
      return state.entries.filter((entry) => {
        if (method !== 'ALL' && entry.method !== method) return false
        if (!keyword) return true
        return (
          String(entry.requestName).toLowerCase().includes(keyword) ||
          String(entry.url).toLowerCase().includes(keyword) ||
          String(entry.method).toLowerCase().includes(keyword)
        )
      })
    },

    stats(state) {
      const total = state.entries.length
      const ok = state.entries.filter((entry) => entry.ok).length
      const totalMs = state.entries.reduce((sum, entry) => sum + (Number(entry.durationMs) || 0), 0)
      return {
        total,
        ok,
        failed: total - ok,
        avgMs: total ? Math.round(totalMs / total) : 0,
      }
    },
  },

  actions: {
    /**
     * @impl VUE3-4.1.1 这里用 watch 的替代边界说明：Options Store 的 action 负责写入，
     * historyLimit 变化由 App.vue 的 watch 调 trim()；watch 的清理与生命周期放在组件层更清楚。
     */
    add(input = {}) {
      const entry = {
        id: uid('his'),
        requestId: input.requestId ?? '',
        requestName: input.requestName || '快速发送',
        method: String(input.method ?? 'GET').toUpperCase(),
        url: input.url ?? '',
        status: Number(input.status ?? 0),
        ok: Boolean(input.ok),
        durationMs: Math.round(Number(input.durationMs) || 0),
        at: input.at ?? new Date().toISOString(),
      }
      this.entries.unshift(entry)
      this.trim()
      return entry
    },

    /**
     * 按 settings.historyLimit 截断；显式 limit 用于导入或测试。
     * 设置项变化后由 App.vue 的 watch 调用，避免 Options Store 里再塞一个 setup watch。
     */
    trim(limit) {
      const max = Math.min(Number(limit ?? useSettingsStore().historyLimit) || 50, HARD_LIMIT)
      if (this.entries.length > max) this.entries = this.entries.slice(0, max)
    },

    clear() {
      // $patch：Options Store 里一次修改多个字段时，集中写比逐条赋值更清楚。
      this.$patch({ entries: [] })
    },

    resetFilters() {
      this.$patch({ filters: { method: 'ALL', keyword: '' } })
    },

    /**
     * 持久化恢复。只恢复 entries；筛选条件是本次会话的临时状态。
     * @param {{ entries?: Array }} snapshot
     */
    hydrate(snapshot) {
      if (!snapshot || !Array.isArray(snapshot.entries)) return
      this.$patch({
        entries: snapshot.entries.map((raw) => ({
          id: raw.id ?? uid('his'),
          requestId: raw.requestId ?? '',
          requestName: raw.requestName ?? '未命名请求',
          method: String(raw.method ?? 'GET').toUpperCase(),
          url: raw.url ?? '',
          status: Number(raw.status ?? 0),
          ok: Boolean(raw.ok),
          durationMs: Math.round(Number(raw.durationMs) || 0),
          at: raw.at ?? new Date().toISOString(),
        })),
      })
      this.trim()
    },
  },
})
