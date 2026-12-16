/**
 * 本文件教什么：
 *   1. 用 ref 保存「会被整体替换 / 清空」的数组，用 reactive 保存「固定形状」的筛选条件，
 *      这就是 ref 与 reactive 的选型分界线。
 *   2. computed 的缓存：过滤结果只在 entries 或 filters 变化时重算，输入框打字不会重算两次。
 *   3. watch 的三件事：显式数据源、默认惰性、返回停止函数；这里监听「历史上限」的变化并立刻截断。
 * API / 语法最小用法：
 *   ```js
 *   const entries = ref([])
 *   const filters = reactive({ method: 'ALL', keyword: '' })
 *   const filtered = computed(() => entries.value.filter((item) => match(item)))
 *   watch(() => useSettingsStore().historyLimit, () => trim())
 *   ```
 * 在数据流里起什么作用：
 *   每次发送成功后，runner 调 `add()` 把 SendResult 浓缩成一条 HistoryEntry 写进来；
 *   HistoryView 读 `filtered` 渲染列表、读 `stats` 做统计，重放时再走一次发送。
 *   持久化插件把 `{ entries, filters }` 写进 `vue3-console:history`，超过上限的部分当场截断。
 * 常见错误：
 *   1. 用 `history.push()` 往 computed 里塞数据 → computed 是只读的，直接报错。
 *   2. 把 entries 写成 reactive([]) 后再整体替换 → 丢响应式；本项目所有写操作都改 entries.value。
 *   3. 忘记按 historyLimit 截断 → localStorage 越写越大，历史页滚动卡顿。
 *   4. 过滤时用 `String.includes` 不转小写 → 关键字搜 `POST` 找不到 `post`。
 * 相关文件：
 *   src/composables/useRequestRunner.js（写入方）、src/stores/settings.js（historyLimit 来源）、
 *   src/views/HistoryView.vue（读列表、过滤、重放、清空）、src/utils/format.js（展示格式化）。
 * 阅读顺序：
 *   stores/index.js → stores/settings.js → stores/collections.js → stores/environments.js
 *   → stores/history.js。
 */
// ────────────────────────────────────────────────────────────
// 历史 store 设计说明
// ────────────────────────────────────────────────────────────
//
// 【一、状态】
// 1. entries：原始记录数组，最新的在数组末尾或开头由 add 决定。
// 2. filters：{ method, keyword } 两个筛选条件。
// 3. filtered：按 filters 过滤后的记录。
// 4. stats：总数、成功数、失败数、平均耗时。
//
// 【二、写入】
// 1. add 只存排障必需字段：方法、URL、状态、耗时、时间、请求名。
// 2. 不存请求头与响应体，避免历史无限膨胀。
// 3. 超过 settings.historyLimit 时截断最旧记录。
//
// 【三、为什么过滤与统计放 store】
// 1. 多个页面共享同一套语义，避免各页各写一份。
// 2. 统计基于原始数据，不受筛选影响。
//
// 【四、常见错误】
// 1. 每次渲染都 filter，长列表卡顿。
// 2. 清空时只清数组不写持久化，刷新后复活。
//
// ────────────────────────────────────────────────────────────

import { computed, reactive, ref, watch } from 'vue'
import { defineStore } from 'pinia'

import { uid } from '@/utils/id'
import { useSettingsStore } from '@/stores/settings'

// 历史列表的硬上限，避免用户把 historyLimit 改成极大值后把 localStorage 撑爆。
const HARD_LIMIT = 500

// [Pinia 专项] 先读专项卡 VUE3-12.1.1、VUE3-12.1.2、VUE3-12.2.1、VUE3-12.2.2、VUE3-12.3.1、VUE3-12.3.2、VUE3-12.5.1、VUE3-12.5.2、VUE3-12.5.3、VUE3-12.6.1、VUE3-12.6.2、VUE3-12.6.3。
// 参考版已把 history 改成 Options Store；练习版保留 setup 写法。
// 本专项要求你把它改成 state/getters/actions 的 Options Store，
// 并用 $patch 重写 clear/resetFilters/hydrate；不要动 79 张核心卡的 @todo 编号。
// 具体验收见 docs/router-pinia-stages.md。
export const useHistoryStore = defineStore('history', () => {
  /**
   * ref 与 reactive 的选型：entries 需要整体替换、清空、截断，所以用 ref（整体换 .value 也会触发更新）；
   * filters 形状固定、字段少，用 reactive 后可以直接 filters.method = 'GET'，不必到处写 .value。
   */
  const entries = ref([])

  // 筛选条件：method 为 'ALL' 表示不过滤方法；keyword 匹配名称、URL 与方法。
  const filters = reactive({ method: 'ALL', keyword: '' })

// TODO [阶段 6 · 历史与重放] @todo VUE3-3.1.2
// 目标：用 computed 做「按方法 + 关键词过滤」，并享受它的缓存（重渲染不重新过滤）
// 输入：filters.method（ALL 表示不过滤）、filters.keyword、entries.value
// 输出：过滤后的数组；无条件时直接返回 entries.value 本身
// 验收：切到 GET 只剩 GET 记录；搜关键词能匹配名称/URL/方法；清空条件后恢复全量
// 提示：只依赖 entries 与 filters，别在里面做时间格式化等副作用；写成方法会每次渲染都跑一遍
// 占位实现：不过滤，原样返回全部记录。
  const filtered = computed(() => entries.value)

  // 统计卡片：总数、成功数、失败数、平均耗时。全部由 entries 派生，不单独存状态。
  const stats = computed(() => {
    const total = entries.value.length
    const ok = entries.value.filter((entry) => entry.ok).length
    const totalMs = entries.value.reduce((sum, entry) => sum + (Number(entry.durationMs) || 0), 0)
    return {
      total,
      ok,
      failed: total - ok,
      avgMs: total ? Math.round(totalMs / total) : 0,
    }
  })

// TODO [阶段 6 · 历史与重放] @todo VUE3-4.1.1
// 目标：用 watch 监听「历史上限」这个外部 store 的值，变化时按新上限截断历史
// 输入：() => useSettingsStore().historyLimit（getter 源，延迟到回调时才取 store）
// 输出：上限变小后 entries 被裁到最新 N 条；上限变大时不补数据
// 验收：把历史上限从 50 改成 3，历史页只剩最新 3 条；刷新后仍是 3 条
// 提示：默认惰性——建立时不执行，只有源真的变了才跑；用 getter 读别的 store 可避免模块顶层提前实例化
// 占位实现：空回调，改上限不会立即截断（下次写入时才截断）。
  watch(
    () => useSettingsStore().historyLimit,
    () => {},
  )

  /**
   * 按当前设置截断历史（新条目在前，保留最新的 N 条）。
   * @param {number} [limit] 显式指定上限，缺省读 settings store
   */
  function trim(limit) {
    const max = Math.min(Number(limit ?? useSettingsStore().historyLimit) || 50, HARD_LIMIT)
    if (entries.value.length > max) entries.value = entries.value.slice(0, max)
  }

  /**
   * 写入一条历史。
   * 为什么在 store 里生成 id 与时间：调用方（runner）只关心业务结果，
   * 历史条目的 id / 时间戳属于「记录」这件事本身的职责。
   * @param {{ requestId?: string, requestName?: string, method?: string, url?: string,
   *   status?: number, ok?: boolean, durationMs?: number, at?: string }} input
   * @returns {object} 写入的条目
   */
  function add(input = {}) {
    const entry = {
      id: uid('his'),
      requestId: input.requestId ?? '',
      requestName: input.requestName || '快速发送',
      method: String(input.method ?? 'GET').toUpperCase(),
      url: input.url ?? '',
      status: Number(input.status ?? 0),
      ok: Boolean(input.ok),
      durationMs: Math.round(Number(input.durationMs) || 0),
      at: input.at ?? new Date().toISOString(),
    }
    // unshift 让最新的在最上面，与「最近 5 条」的语义一致。
    entries.value.unshift(entry)
    trim()
    return entry
  }

  /**
   * 清空历史（保留筛选条件，用户可能只是清列表不想重置筛选）。
   */
  function clear() {
    entries.value = []
  }

  /**
   * 重置筛选条件。
   */
  function resetFilters() {
    filters.method = 'ALL'
    filters.keyword = ''
  }

// TODO [阶段 2 · 状态与持久化] @todo VUE3-2.3.1
// 目标：把 localStorage 里的历史快照恢复成 entries（整体替换 ref 的 .value，不逐条改）
// 输入：snapshot（{ entries: [...] }，可能缺字段、可能是旧版本结构）
// 输出：entries.value 换成归一化后的数组；筛选项保持默认（临时状态不持久化），再调 trim() 截断
// 验收：发几次请求后刷新页面，历史还在；导入一份旧快照缺 requestName 时不报错、显示「未命名请求」
// 提示：每个字段都要兜底；整体替换写成 entries.value = next（ref 支持整体换），不要 forEach push
//
// 占位实现：什么都不恢复（刷新后历史为空，页面正常打开）。
  function hydrate(snapshot) {
    void snapshot
  }

  return {
    entries,
    filters,
    filtered,
    stats,
    add,
    clear,
    resetFilters,
    hydrate,
  }
})
