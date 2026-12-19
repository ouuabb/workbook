import { ref } from 'vue'
import { defineStore } from 'pinia'

// settings 不 import history：依赖方向保持单向 history → settings
export const useSettingsStore = defineStore('settings', () => {
  const historyLimit = ref(3)
  const DEFAULT_LIMIT = 3

  function setHistoryLimit(value) {
    const next = Math.round(Number(value))
    historyLimit.value = Number.isFinite(next)
      ? Math.min(Math.max(next, 1), 10)
      : DEFAULT_LIMIT
  }

  return { historyLimit, setHistoryLimit }
})
