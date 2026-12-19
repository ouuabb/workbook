import { defineStore } from 'pinia'

// 这个 store 已经写好；动作会整体替换数组或对象，便于观察解构是否丢响应式
export const useHistoryStore = defineStore('history', {
  state: () => ({
    entries: [
      { id: 1, url: 'https://example.com/a' },
      { id: 2, url: 'https://example.com/b' },
    ],
    filters: { keyword: '' },
    nextId: 3,
  }),
  getters: {
    filtered: (state) =>
      state.entries.filter((entry) => entry.url.includes(state.filters.keyword)),
  },
  actions: {
    addEntry() {
      const id = this.nextId
      this.nextId += 1
      this.entries = [...this.entries, { id, url: `https://example.com/${id}` }]
    },
    clear() {
      this.entries = []
    },
    resetFilters() {
      this.filters = { keyword: '' }
    },
  },
})
