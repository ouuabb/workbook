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
