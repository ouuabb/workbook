/**
 * 阶段 08-settings · 设置与状态持久化
 *
 * 本文件职责：设置 Store：紧凑模式、请求超时、恢复默认。
 * 本阶段目标：完成设置页、Pinia 持久化插件，并对照 Options API 的 $refs / $parent。
 * 关键知识点：Options Store、$patch、$subscribe、插件、provide / inject、$refs / $parent
 * 阅读顺序：pinia.js → settings.js → SettingsView.vue → SettingsGeneralView.vue → OptionsApiLab.vue
 *
 * 练习版：先读本文件里的 TODO 和阶段 README，再补代码；卡住 20 分钟再对照参考版。 *
 * 对应 zx 笔记（知识点说明优先引用这些笔记）：
 * - [Vue 3 的 setup 是什么](https://cordis.234.wiki/notes/dc9c6d0a-f1d0-4f5f-a661-d15f8636e9ae)
 * - [Vue 3 的 $refs、$parent 与 provide/inject](https://cordis.234.wiki/notes/ba9a2df2-7a05-4585-9688-a9ca7d2f97e0)
 * - [Vue 3 的 v-model 与 $attrs](https://cordis.234.wiki/notes/cc0df465-6f37-4bad-be4d-27530994060b)
 *
 */

/*
 * 知识卡片（会重复出现）
 *
 * Pinia 的 Options Store 和 Vuex 很像：state、getters、actions。
 * storeToRefs 只解构 state/getter；action 仍从 store 上调用。
 * $patch 适合一次改多个字段，或恢复一组默认设置。
 */

import { defineStore } from 'pinia'

/**
 * Options Store：适合“字段少、行为简单”的设置。
 * 它会被 stores/index.js 的持久化插件自动保存。
 */
export const useSettingsStore = defineStore('settings', {
  state: () => ({
    compact: false,
    timeout: 10000,
  }),
  actions: {
    toggleCompact() {
      this.compact = !this.compact
    },
    setTimeout(value) {
      this.timeout = Math.min(60000, Math.max(1000, Number(value) || 10000))
    },
    reset() {
      // 用 $patch 一次改多个字段，避免写三次赋值。
      this.$patch({ compact: false, timeout: 10000 })
    },
  },
})
