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

  mutations: {
    RECORD(currentState, { entry, limit }) {
      // 历史是快照，深拷贝一份再存，避免外部继续修改同一个对象。
      currentState.entries.unshift(JSON.parse(JSON.stringify(entry)))

      // 上限来自设置页；非数字时回落到 50，避免 NaN 让 slice 得到空数组。
      const max = Number(limit)
      const safeLimit = Number.isFinite(max) && max > 0 ? max : 50
      if (currentState.entries.length > safeLimit) {
        // 直接替换数组引用比 splice 更能让 Vue 2 的依赖清晰触发（两者都可用，这里选择更直观的写法）。
        currentState.entries = currentState.entries.slice(0, safeLimit)
      }
    },

    CLEAR(currentState) {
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

/*

 * ── 阅读复盘：历史模块 ─────────────────────────────────────
 * 历史是“发送结果的追加日志”，只增不改（除了清空与上限裁剪）。
 *
 * 【1】HistoryEntry 字段
 * id、requestId、requestName、method、url、status、ok、durationMs、
 * at、environmentName。requestName/environmentName 是发送时的快照，
 * 请求或环境后来改名/删除，历史仍能还原当时上下文。
 *
 * 【2】record
 * 生成 id/at，unshift 到数组头（最新在前），再按 historyLimit
 * slice。slice 产生新数组，保证响应式更新；splice 也可，但 slice
 * 更不容易出错。
 *
 * 【3】为什么不在 store 里算相对时间
 * 存 ISO 字符串，展示交给 filter。存储层不依赖 UI 语言/时区，
 * 测试也稳定。
 *
 * 【4】getters
 * newestFirst 即 state 顺序；count；byId；byRequest；successCount。
 * getter 不排序（顺序已在写入时保证），避免每次渲染都 sort。
 *
 * 【5】clear
 * 直接替换空数组；不要 length=0（Vue 2 对 length 赋值不触发更新）。
 * 清空后 persist 写入空数组。
 *
 * 【6】上限
 * historyLimit 来自 settings；record 时读取当时值。改设置不会
 * 追溯裁剪，这是有意的：用户调小上限不应立刻丢历史，直到下次写入。
 *
 * 【7】常见错误：记录响应体
 * 历史只存元数据，不存 body（可能很大）。重放时重新发送，
 * 而不是回放旧响应；这样历史文件小、隐私风险低。
 *
 * 【8】常见错误：用 Date.now() 做 id
 * 同一毫秒连发两次会重复；createId 带序号。
 *
 * 【9】测试建议
 * 1）发送后最新记录在第一条；
 * 2）超过上限只保留 N 条；
 * 3）清空后 count=0；
 * 4）删除请求后历史仍在；
 * 5）刷新后历史保持。


 */
