/**
 * 阶段 05-history · 请求历史
 *
 * 本文件职责：历史 Store：最近 50 条请求记录，按集合清理。
 * 本阶段目标：记录最近请求，支持按方法筛选、重放和清空。
 * 关键知识点：Setup Store、数组上限、query 同步、编程式导航
 * 阅读顺序：history.js → HistoryView.vue
 *
 * 练习版：本文件是骨架。entries/count 已给出，3 个 action 的签名与契约保留，
 * 函数体留成 TODO；你要补“写入、按集合清理、清空”，再完成 HistoryView 的筛选与重放。
 * 卡住 20 分钟再对照参考版。
 *
 * 对应 zx 笔记（知识点说明优先引用这些笔记）：
 * - [Vue 3 的 watch 是什么](https://cordis.234.wiki/notes/332e6f29-a0d9-4ec8-95c2-9da024c088a6)
 * - [Vue 3 的 computed 是什么](https://cordis.234.wiki/notes/f8789082-9c03-4e60-a5cc-1e33f30816d1)
 *
 */

import { computed, ref } from 'vue'
import { defineStore } from 'pinia'
import { uid } from '../02-workbench/format.js'

/**
 * Setup Store：历史记录是一个有上限的数组。
 * 这里不做网络，只负责保存“已经发生过的请求”，供历史页重放。
 *
 * TODO 总览（3 个）：record、removeForCollection、clear。
 * entries 的字段由写入方 HomeView 传入，读取方 HistoryView 只依赖稳定字段，不要改契约。
 */
export const useHistoryStore = defineStore('history', () => {
  // state：最新一条在最前（unshift 写入）；初始为空。
  const entries = ref([])
  // getter：历史条数，页面标题/空状态会用到。
  const count = computed(() => entries.value.length)

  /**
   * 记录一次请求结果，追加到历史最前面，并截断到 50 条。
   * @param {object} entry 请求结果快照，字段包括：
   *   method、url、status、elapsed、collectionId?、request?（完整草稿快照）
   * @returns {void}
   *
   * TODO：
   *   1. 构造一条新记录：id 用 uid('run')，at 用 new Date().toISOString()，
   *      status 缺省 0，elapsed 缺省 0，最后用 ...entry 覆盖这些默认值；
   *   2. 用 unshift 放到数组最前（不要 push 到末尾，页面按“最新在前”展示）；
   *   3. 用 slice(0, 50) 截断，避免 localStorage 无限增长。
   * 注意：默认值在前、entry 在后，调用方显式传 status 时才能覆盖 0。
   */
  function record(entry) {
    // TODO：补全默认字段、unshift、截断 50 条
  }

  /**
   * 删除某个集合关联的全部历史（集合 store 删除集合时调用）。
   * @param {string} collectionId
   * @returns {void}
   *
   * TODO：用 filter 保留 entry.collectionId !== collectionId 的记录并重新赋值。
   * 没有历史命中时应当静默通过，不要报错。
   */
  function removeForCollection(collectionId) {
    // TODO：过滤掉该集合的历史
  }

  /**
   * 清空全部历史（历史页“清空”按钮调用）。
   * @returns {void}
   *
   * TODO：把 entries.value 重新赋值为空数组。
   * 用赋值而不是 length = 0，保持和 removeForCollection 一样的替换语义。
   */
  function clear() {
    // TODO：清空 entries
  }

  return { entries, count, record, removeForCollection, clear }
})

/*
 * 练习指导 · 阶段 05（本文件是骨架，你要补 3 个 action）
 *
 * 本文件练什么：记录结构由写入方决定，读取方只依赖稳定字段。
 *   state：entries（ref，最新在前）。
 *   getter：count（已给出）。
 *   action 契约：
 *     record(entry) → void
 *       自动补 id（run-xxx）、at（ISO 时间）、status=0、elapsed=0，
 *       再用 entry 覆盖；随后 unshift 并 slice(0, 50)。
 *     removeForCollection(collectionId) → void（删除集合时由 collections store 调用）
 *     clear() → void
 *   一条 entry 的稳定字段：id、at、method、url、status、elapsed、collectionId?、request?。
 *   其中 request 是 HomeView 存的“完整草稿快照”，重放时用它填回表单。
 *
 * 页面层怎么配合：
 *   const store = useHistoryStore()
 *   const { entries, count } = storeToRefs(store)
 *   store.record({ method, url, status, elapsed, request: { ...draft } })
 *   存 request 前先转成普通对象/深拷贝，避免把 reactive Proxy 写进 localStorage。
 *
 * 验收：
 *   - 成功请求后 entries 长度 +1，最新一条在最前；
 *   - 连续发 51 次，长度仍是 50（旧的被截掉）；
 *   - 清空后长度 0；删除集合后对应记录被移除；
 *   - 调用方传 status: 404 时，记录里是 404 而不是默认 0；
 *   - 刷新后历史仍在（阶段 08 插件生效后）。
 *
 * 常见错误：
 *   - 在页面里直接 historyStore.entries.unshift(...)，绕过 id/上限；
 *   - 把整个 reactive draft 存进 entry（Proxy 序列化问题），要先转普通对象；
 *   - 用 push 加在末尾，页面又按时间倒序显示，顺序会乱；
 *   - 默认字段写在 ...entry 后面，调用方传的 status 被 0 覆盖。
 *
 * 参考版：starters/vue3-project/src/stages/05-history/history.js
 * 先按契约补完 3 个函数体，再完成 HistoryView 的筛选与重放。
 */
