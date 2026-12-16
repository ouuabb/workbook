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
      // 1. 校验 raw 是对象且 raw.entries 是数组；非数组返回 false
      // 2. 过滤并归一化：只保留含非空字符串 url 的项；id 缺失或非法时补递增数字；url 非法的项丢弃
      // 3. 若没有任何合法项且原数组非空？可按“过滤合法项”后照常恢复
      // 4. 用函数形式 this.$patch((state) => { ... })：
      //    - entries 用 state.entries.splice(0, state.entries.length, ...nextEntries) 就地替换
      //    - filters 按明确字段赋值，例如 state.filters.keyword = String(raw.filters?.keyword ?? '')
      // 5. 同步 nextId，避免后续新增与恢复的 id 冲突
      // 6. 返回 true 表示恢复成功
      return false
    },
  },
})
