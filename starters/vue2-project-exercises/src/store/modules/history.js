/*
 * 本文件教什么：
 *   历史记录模块：追加、按请求过滤、按条数上限截断、清空。
 * API / 语法最小用法：
 *   store.dispatch('history/record', { entry, limit: 50 })
 *   store.getters['history/newestFirst']
 * 在数据流里起什么作用：
 *   请求完成（成功或失败）时，requestRunner mixin 派发 record；
 *   历史页读取 newestFirst 展示；重放时再按 entry 里的字段构造一次请求。
 * 常见错误：
 *   1. 用 push 追加到末尾再 reverse：模板每次渲染都多一次拷贝，直接 unshift 更简单；
 *   2. 截断时用 splice(limit) 但 limit 是字符串：'50' 会隐式转换，超限提示却显示错误；
 *   3. 历史里存 request 对象引用：请求之后被编辑，历史会“自己变化”，失去快照意义。
 * 相关文件：
 *   src/mixins/requestRunner.js、src/views/HistoryView.vue、src/data/seed.js。
 * 阅读顺序：
 *   src/data/seed.js → 本文件 → src/mixins/requestRunner.js → src/views/HistoryView.vue。
 */

import { createSeedHistory } from '@/data/seed'

export function createHistoryState(persisted) {
  const entries = Array.isArray(persisted) ? persisted : createSeedHistory()
  return { entries }
}

// @card VUE3-2.1.2 Vue 2 对应写法是 data() 里的普通属性：Vue 3 的 ref 需要 .value 才能读写，
// Vue 2 的 state.entries 在 JS 里直接读写，在模板里也直接写 entries，没有 .value 这层壳。
// 换句话说：Vue 2 的所有响应式数据都相当于“已自动解包”。
const state = createHistoryState()

export default {
  namespaced: true,
  state,

  getters: {
    // 新记录放在数组头部，这里只保证顺序稳定，不再排序。
    newestFirst: (currentState) => currentState.entries,

    count: (currentState) => currentState.entries.length,

    byId: (currentState) => (id) => currentState.entries.find((item) => item.id === id) || null,

    // 历史页的“只看某个请求”过滤：不改变 state，只在读取时派生。
    byRequest: (currentState) => (requestId) =>
      currentState.entries.filter((entry) => entry.requestId === requestId),

    successCount: (currentState) => currentState.entries.filter((entry) => entry.ok).length
  },

  // TODO [阶段 6 · 历史与重放] @todo VUE3-9.1.3
  // 目标：把“写历史”当成有清理责任的资源处理——追加时存快照、超过上限就截断、清空时不留下旧引用
  // 输入：{ entry, limit }、CLEAR 无参、REPLACE_STATE 的 entries（导入/重置）
  // 输出：entries 头部新增一条深拷贝；长度不超过 limit（非法值回落到 50）；CLEAR 后为 []
  // 验收：连发 3 次请求，历史最上面 3 条与发送顺序相反；把 settings.historyLimit 改成 5 后再发，列表最多 5 条；点“清空”后立即为空且刷新仍为空
  // 提示：entry 是快照，用 JSON.parse(JSON.stringify(entry)) 复制；截断用 slice(0, safeLimit)；limit 先 Number() 再判断 Number.isFinite && > 0
  mutations: {
    RECORD(currentState, { entry, limit }) {
      // 占位：只追加，不复制也不截断。TODO 要求补快照、上限与清空语义。
      currentState.entries.unshift(entry)
      void limit
    },

    CLEAR(currentState) {
      // 占位：已能清空；TODO 要求与 RECORD 的截断一起验证。
      currentState.entries = []
    },

    REPLACE_STATE(currentState, entries) {
      currentState.entries = Array.isArray(entries) ? entries : []
    }
  },

  actions: {
    record({ commit }, payload) {
      commit('RECORD', payload)
    },

    clear({ commit }) {
      commit('CLEAR')
    }
  }
}
