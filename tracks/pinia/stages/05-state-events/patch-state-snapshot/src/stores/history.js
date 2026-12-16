import { defineStore } from 'pinia'

export const useHistoryStore = defineStore('snapshot-history', {
  state: () => ({
    entries: [
      { id: 1, url: 'https://example.com/a' },
      { id: 2, url: 'https://example.com/b' },
    ],
    filters: { keyword: '' },
    nextId: 3,
  }),
  actions: {
    add(url) {
      const id = this.nextId
      this.nextId += 1
      this.entries.push({ id, url })
    },
    hydrate(raw) {
      // TODO（PINIA-5.3）：实现受控恢复
      // 1. 校验 raw 是对象且 raw.entries 是数组；快照缺失或 entries 不是数组时返回 false，且不修改 state
      // 2. 对 entries 逐条过滤并归一化：只保留 item && typeof item.url === 'string' 的项；
      //    id 缺失或非法时补递增数字；不把未知字段写入 state
      // 3. entries 中的非法项只是被过滤，过滤后即使为空也照常恢复并返回 true
      // 4. 用函数形式 this.$patch((state) => { ... })：
      //    - entries 用 state.entries.splice(0, state.entries.length, ...nextEntries) 就地替换
      //    - filters 按明确字段赋值，例如 state.filters.keyword = String(raw.filters?.keyword ?? '')
      // 5. 同步 nextId，避免后续新增与恢复的 id 冲突
      // 6. 返回 true 表示恢复成功
      return false
    },
  },
})
