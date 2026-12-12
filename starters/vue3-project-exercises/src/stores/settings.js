/**
 * 本文件教什么：
 *   1. 为什么配置项要用 ref 而不是 reactive：`theme` 是字符串，reactive 只接收对象。
 *   2. watchEffect 的典型用途：不需要旧值、只关心「依赖变了就同步一次」的副作用。
 *   3. 主题/密度如何通过 `document.documentElement.dataset` 交给 CSS 变量控制，而不是在组件里写死颜色。
 * API / 语法最小用法：
 *   ```js
 *   const theme = ref('light')
 *   watchEffect(() => {
 *     document.documentElement.dataset.theme = theme.value
 *   })
 *   ```
 * 在数据流里起什么作用：
 *   全局配置的唯一数据源。SettingsGeneralView 修改它 → watchEffect 立刻把 data-theme 写到 <html> 上
 *   → styles.css 里的 CSS 变量切换 → 全站变色。超时时间与历史上限被 runner / history store 读取。
 *   持久化插件把 `{ theme, density, timeoutMs, historyLimit }` 写进 `vue3-console:settings`。
 * 常见错误：
 *   1. `reactive('light')` → 开发环境告警「value cannot be made reactive」，值也不会更新。
 *   2. 在组件里各自 watch 一次主题 → 多处副作用顺序不确定；统一放在 store 里只写一次。
 *   3. watchEffect 里读 `document` 之外的响应式数据又不小心写入同一个 ref → 无限循环。
 *   4. 只改 ref 不改 DOM → CSS 变量没有切换，页面看起来「点了没反应」。
 * 相关文件：
 *   src/data/seed.js（默认值）、src/styles.css（CSS 变量与 data-theme 选择器）、
 *   src/views/SettingsGeneralView.vue（编辑面板）、src/composables/useRequestRunner.js（读超时与上限）。
 * 阅读顺序：
 *   stores/index.js → stores/settings.js → stores/collections.js → stores/environments.js
 *   → stores/history.js。
 */
// ────────────────────────────────────────────────────────────
// 设置 store 补充说明
// 1. 四个设置项：theme、density、timeoutMs、historyLimit。
// 2. reset 写回默认值，不删除键。
// 3. hydrate 做类型校验，非法值回退默认。
// 4. 持久化由插件统一订阅，store 内不写 localStorage。
// ────────────────────────────────────────────────────────────

import { computed, ref, watchEffect } from 'vue'
import { defineStore } from 'pinia'

import { createDefaultSettings } from '@/data/seed'

// 合法取值白名单：持久化数据或导入文件可能带非法值，统一在这里收敛。
const THEMES = ['light', 'dark']
const DENSITIES = ['comfortable', 'compact']

export const useSettingsStore = defineStore('settings', () => {
  /**
   * 为什么四项都用 ref：theme 是字符串、timeoutMs 是数字，都属于基本类型，reactive 无法代理；
   * 脚本里读写统一带 .value。
   */
  const theme = ref('light')
  const density = ref('comfortable')
  const timeoutMs = ref(10000)
  const historyLimit = ref(50)

  // 只读快照，供「数据设置」页导出时使用；直接返回 $state 也可以，但这里显式列出字段更清楚。
  const settings = computed(() => ({
    theme: theme.value,
    density: density.value,
    timeoutMs: timeoutMs.value,
    historyLimit: historyLimit.value,
  }))

  /**
   * @card VUE3-4.2.2 watchEffect 与 watch 的区别：主题同步只需要「依赖变了就重跑」，
   * 不需要旧值、也不需要显式指定源，所以用 watchEffect（建立时立即执行一次，顺便完成首屏主题初始化）。
   * 如果换成 watch(theme, ...) 就必须补 immediate: true，否则首屏不会应用主题。
   */
  watchEffect(() => {
    const root = document.documentElement
    // dataset 写 data-theme / data-density，styles.css 用 [data-theme='dark'] 选择器接管颜色。
    root.dataset.theme = THEMES.includes(theme.value) ? theme.value : 'light'
    root.dataset.density = DENSITIES.includes(density.value) ? density.value : 'comfortable'
    // 让浏览器原生控件（滚动条、输入框）也跟随主题。
    root.style.colorScheme = THEMES.includes(theme.value) ? theme.value : 'light'
  })

  /**
   * 批量更新设置。
   * 每个字段单独校验并夹在合理区间，避免用户输入 0 或负数导致超时逻辑失效。
   * @param {Partial<{ theme: string, density: string, timeoutMs: number, historyLimit: number }>} patch
   */
  function update(patch = {}) {
    if (patch.theme !== undefined && THEMES.includes(patch.theme)) theme.value = patch.theme
    if (patch.density !== undefined && DENSITIES.includes(patch.density)) density.value = patch.density
    if (patch.timeoutMs !== undefined) {
      const next = Number(patch.timeoutMs)
      // 允许 0 表示「不设超时」，其余夹在 1s ~ 120s。
      timeoutMs.value = Number.isFinite(next) ? Math.min(Math.max(next, 0), 120000) : 10000
    }
    if (patch.historyLimit !== undefined) {
      const next = Number(patch.historyLimit)
      // 至少保留 1 条，最多 500 条，避免用户写出 0 或过大的值。
      historyLimit.value = Number.isFinite(next) ? Math.min(Math.max(Math.round(next), 1), 500) : 50
    }
  }

  /**
   * 恢复默认设置（设置页的「恢复默认」按钮）。
   */
  function reset() {
    const defaults = createDefaultSettings()
    theme.value = defaults.theme
    density.value = defaults.density
    timeoutMs.value = defaults.timeoutMs
    historyLimit.value = defaults.historyLimit
  }

// TODO [阶段 2 · 状态与持久化] @todo VUE3-2.2.2
// 目标：恢复设置快照，逐项兜底：合法值直接用，非法值回落到默认值
// 输入：snapshot（{ theme, density, timeoutMs, historyLimit }，可能缺字段或类型不对）
// 输出：四个 ref 被写成合法值（theme 只能 light/dark，historyLimit 夹到 1–500，timeoutMs 夹到 0–120000）
// 验收：改主题 + 超时后刷新，页面仍是深色、超时仍是 5000；手工把快照 theme 改成 "blue" 后刷新回到浅色
// 提示：四个配置项都是基本类型，必须用 ref；白名单判断 + createDefaultSettings() 兜底即可
//
// 占位实现：什么都不恢复（刷新后回到默认设置，页面正常打开）。
  function hydrate(snapshot) {
    void snapshot
  }

  return {
    theme,
    density,
    timeoutMs,
    historyLimit,
    settings,
    update,
    reset,
    hydrate,
  }
})
