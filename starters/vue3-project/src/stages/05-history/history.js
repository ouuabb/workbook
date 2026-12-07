/**
 * 阶段 05-history · 请求历史
 *
 * 【本文件在教什么】
 * 1. 又一个 Setup Store，但和 collections 的“增删改查”不同，这里是一个“只追加、有上限”的日志：
 *    每次请求完成 → unshift 到头部 → 截断到 50 条。
 * 2. 为什么上限放在 store 的 action 里，而不是页面里：任何调用方（工作台、将来的其它页面）都自动受限，
 *    不会出现“某个入口忘了截断，localStorage 越存越大”。
 * 3. 替换数组（`entries.value = ...`）而不是原地 push/splice：写法更简单，
 *    而且持久化插件拿到的 state 永远是“一整份新快照”，不会读到改到一半的数组。
 *
 * 【API 最小用法】
 *   const store = useHistoryStore()
 *   store.record({ method: 'GET', url: 'https://…', status: 200, elapsed: 123 })
 *   store.entries        // state：数组（在组件里要 storeToRefs 才能解构保持响应）
 *   store.count          // getter：条目数
 *   store.removeForCollection('col-1')  // action：删集合时顺带清它的历史
 *   store.clear()        // action：清空
 *   - defineStore('history', setupFn)：第一个参数是 store id，也是持久化用的 key。
 *   - 返回对象里写什么，store 就暴露什么；没返回的内部变量外部访问不到。
 *
 * 【在本项目的数据流】
 *   HomeView.submit() 收到响应后
 *     → historyStore.record({ method, url: draft.url, status, elapsed, collectionId, request: 草稿快照 })
 *     → unshift 到 entries 头部（最新的在最上面），再 slice(0, 50)
 *     → 08-settings/pinia.js 的持久化插件通过 $subscribe 把整份 state 写进 localStorage
 *     → HistoryView 用 storeToRefs 读 entries，按 method 过滤、显示、点“重放”
 *   删除集合时：collections.removeCollection() 内部调用本 store 的 removeForCollection()，
 *   防止历史里留下“点开就报错”的孤儿记录。
 *
 * 【常见错误】
 *   1. 在页面里直接 `historyStore.entries.unshift(...)`：绕过了上限和 id/时间戳补全，还会破坏持久化快照的一致性。
 *   2. 用 `entries.value.push()` 后忘记截断：历史无限增长，打开页面越来越慢，localStorage 也会被占满。
 *   3. 记录时传了 `id` 或 `at`：`...entry` 在默认值之后展开，会覆盖自动生成的 id/时间戳。
 *      调用方应该只传业务字段，标识交给 store —— 本项目的 HomeView 就是这么做的。
 *   4. 把整个 store 对象或响应对象塞进记录：持久化时 JSON.stringify 可能因为循环引用直接抛错；
 *      需要的是“可序列化的快照”（HomeView 用 JSON.parse(JSON.stringify(draft)) 复制）。
 *   5. 认为 removeForCollection 删的是请求：它按 `entry.collectionId` 过滤，删的是“属于这个集合的全部历史”。
 *   6. 在 computed 之外手写 `entries.value.length` 并在模板里用：没问题，但 count 已经封装好了，
 *      用 count 能让“计数口径”只有一处。
 *   7. 在 store 内部把 `count` 写成函数 `count()`：getter 应该是不带参数的 computed，调用方写 store.count 而不是 store.count()。
 *
 * 【阅读顺序】
 *   先读 02-workbench/format.js 的 uid 和 formatTime（id 与时间戳从哪来）
 *   → 本文件（store 结构 + 上限 + 跨 store 清理）→ HistoryView.vue（怎么读、怎么筛选、怎么重放）
 *   → 03-collections/CollectionsView.vue 里“删除集合”如何触发本文件的 removeForCollection。
 *
 * 【对应 zx 笔记】
 *   - [Pinia 官方文档：State / Getters / Actions](https://pinia.vuejs.org/core-concepts/)
 *   - [Vue 3 的 computed 是什么](https://cordis.234.wiki/notes/f8789082-9c03-4e60-a5cc-1e33f30816d1)
 *   - [Vue 3 的 watch 是什么](https://cordis.234.wiki/notes/332e6f29-a0d9-4ec8-95c2-9da024c088a6)
 */

import { computed, ref } from 'vue'
import { defineStore } from 'pinia'
import { uid } from '../02-workbench/format.js'

/**
 * Setup Store：历史记录是一个有上限的数组。
 * 这里不做网络，只负责保存“已经发生过的请求”，供历史页重放。
 *
 * Setup Store 的形状就是“用 ref/computed/function 组合出状态”，最后 return 出去：
 * - ref      → state
 * - computed → getter
 * - function → action
 * 与 Options Store 相比没有 this，写起来更像普通函数；本项目的 settings / environments 用的是另一种写法，可对照阅读。
 */
export const useHistoryStore = defineStore('history', () => {
  // state：最新的记录在数组最前面，所以 unshift 而不是 push。
  const entries = ref([])
  // getter：只依赖 entries.length；用 computed 缓存，模板里反复读也不重复算。
  const count = computed(() => entries.value.length)

  /**
   * 记录一条请求。
   * 参数 entry 由调用方给出：method / url / status / elapsed / collectionId / request。
   * 默认值写在前面，`...entry` 放在最后，所以调用方传的字段可以覆盖默认值（包括 id —— 这是刻意留的扩展点）。
   */
  function record(entry) {
    entries.value.unshift({
      // 每条历史一个稳定 id，重放时用它找回完整记录（URL 里只传这个 id，不传整条数据）。
      id: uid('run'),
      // ISO 字符串：能直接 JSON 序列化进 localStorage，也不受时区数字偏移影响。
      at: new Date().toISOString(),
      // status / elapsed 给默认值，避免“请求失败也要记一条”时字段是 undefined。
      status: 0,
      elapsed: 0,
      // 展开调用方传进来的业务字段（method、url、collectionId、request 快照……）。
      ...entry,
    })
    // 历史只保留最近 50 条，避免 localStorage 无限增长。
    // 用「赋一个新数组」而不是 splice 原地删：替换数组一定触发响应式，持久化插件拿到的也是一份完整新值。
    entries.value = entries.value.slice(0, 50)
  }

  function removeForCollection(collectionId) {
    // 按集合清理：删集合时调用，避免历史里留下点开就会 404 的孤儿记录。
    // 这里比较的是 entry.collectionId，所以记录请求时必须把 collectionId 一起存下来。
    entries.value = entries.value.filter((entry) => entry.collectionId !== collectionId)
  }

  function clear() {
    // 直接换新数组，保证所有依赖 entries 的 computed 都会重新计算。
    entries.value = []
  }

  // 只暴露这些：entries / count / record / removeForCollection / clear。
  // 外部不能直接拿到内部数组引用去改，所有修改都必须走 action——这就是 store 的“公开接口”边界。
  return { entries, count, record, removeForCollection, clear }
})
