import { defineStore } from 'pinia'

// 这个 store 已经写好，包含成功与抛错两种 action，用来观察订阅事件
export const useEntriesStore = defineStore('action-entries', {
  state: () => ({ entries: [], nextId: 1 }),
  actions: {
    addEntry(url) {
      if (!url) {
        throw new Error('url 不能为空')
      }
      const id = this.nextId
      this.nextId += 1
      this.entries.push({ id, url })
      return this.entries.length
    },
    clear() {
      this.entries = []
    },
  },
})
