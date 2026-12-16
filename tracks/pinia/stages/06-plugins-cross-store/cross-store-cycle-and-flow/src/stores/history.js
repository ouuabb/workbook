import { defineStore } from 'pinia'
import { useSettingsStore } from './settings'

export const useHistoryStore = defineStore('history', {
  state: () => ({ entries: [], nextId: 1 }),
  actions: {
    addEntry(label) {
      const id = this.nextId
      this.nextId += 1
      this.entries.push({ id, label })
    },
    trim(limit) {
      // TODO（PINIA-6.3）：在 action 内按需调用 settings store，不要把它 import 到模块顶层
      // 1. const settings = useSettingsStore()
      // 2. const rawLimit = limit ?? settings.historyLimit
      // 3. const max = Number.isFinite(Number(rawLimit)) ? Math.min(Math.max(Math.round(Number(rawLimit)), 1), 10) : 3
      // 4. 如果 this.entries.length > max，截取保留前 max 条
    },
  },
})
