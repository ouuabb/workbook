/**
 * 阶段 08-pinia · Pinia 专项：Store、插件与持久化
 *
 * 【本文件在教什么】
 * 1. Options Store 的完整写法：`defineStore(id, { state, getters, actions })`，与 03/05 的 Setup Store 对照。
 *    这里字段少、行为简单，用 Options 写法更贴近 Vuex 的阅读经验；也顺便复习“state 必须是函数”。
 * 2. action 里用 `this` 访问 store 本身（Options Store 的 action 绑定 store 实例，可以 this.compact = …），
 *    并且 action 里可以再调用 `this.$patch(...)`。
 * 3. 输入范围校验放在 store 而不是页面：`setTimeout` 把任意输入夹到 1000–60000，
 *    页面就算传字符串、负数也不会写坏状态。
 *
 * 【API 最小用法】
 *   export const useSettingsStore = defineStore('settings', {
 *     state: () => ({ compact: false, timeout: 10000 }),   // 必须是函数，保证每个 pinia 实例拿到独立对象
 *     actions: {
 *       toggleCompact() { this.compact = !this.compact },  // this 就是 store
 *       reset() { this.$patch({ compact: false, timeout: 10000 }) }, // 一次改多个字段
 *     },
 *   })
 *   // 页面里：
 *   const settings = useSettingsStore()
 *   const { compact, timeout } = storeToRefs(settings)   // 解构 state 必须用 storeToRefs
 *   settings.setTimeout(15000)                            // action 直接从 store 上调用
 *
 * 【在本项目的数据流】
 *   localStorage（pinia.js 的持久化插件在 store 创建时 $patch 还原）
 *     → settings.compact：App.vue 把它 provide 出去 → ResponsePanel inject 后决定 .compact 类
 *     → settings.timeout：HomeView.submit() 传 `timeout: settings.timeout` 给 useRequestRunner.send()
 *       → send() 里 setTimeout(abort, timeout)，超时就取消请求
 *   设置页修改 → action / $patch → state 变化 → $subscribe 写回 localStorage
 *   注意本 store 没有 getters：值本身就是最终结果，不需要派生；getters 只用于“由 state 算出来的值”。
 *
 * 【常见错误】
 *   1. 把 state 写成对象 `state: { compact: false }`：Pinia 要求函数，否则不同 pinia 实例会共享同一份对象。
 *   2. 在 action 里用箭头函数：箭头函数没有自己的 this，`this.compact` 会变成 undefined 或外层 this。
 *   3. 在 getter 里修改 state：getter 是只读派生值，写操作放 action。
 *   4. 页面里 `const { compact } = settings`：拿到的是普通布尔值，之后改 store 页面不更新；必须 storeToRefs。
 *   5. `setTimeout` 名字与浏览器全局 `setTimeout` 同名：在 store 内部通过 `this.setTimeout` 调用没问题，
 *      但如果页面里 `const { setTimeout } = store` 解构，就会遮住全局定时器，容易误用——本项目没有这么做。
 *   6. 想让 timeout 支持“0 表示不超时”：现在 `Number(value) || 10000` 会把 0 当成无效值改成 10000，
 *      这是当前实现的既定行为，改语义要同时改页面提示文案。
 *   7. 以为改了 timeout 会立刻影响正在进行的请求：不会，下一次 send 才会读取新值。
 *   8. 在 SettingsGeneralView 里直接 `settings.$patch({ timeout: … })` 绕过 action：本项目里未做范围校验的
 *      $patch 只用于“恢复默认”这种已知合法值，用户输入走 setTimeout，保持校验集中。
 *
 * 【阅读顺序】
 *   先读 pinia.js（localStorage 什么时候恢复、什么时候写回）→ 本文件（state 与 action）
 *   → SettingsView.vue（嵌套路由外壳）→ SettingsGeneralView.vue（页面怎么改这两个字段）
 *   → 02-workbench/HomeView.vue 的 `timeout: settings.timeout`（超时怎么用上）。
 *
 * 【对应 zx 笔记】
 *   - [Vue 3 的 setup 是什么](https://cordis.234.wiki/notes/dc9c6d0a-f1d0-4f5f-a661-d15f8636e9ae)
 *   - [Vue 3 的 $refs、$parent 与 provide/inject](https://cordis.234.wiki/notes/ba9a2df2-7a05-4585-9688-a9ca7d2f97e0)
 *   - [Pinia 官方文档：Plugins](https://pinia.vuejs.org/core-concepts/plugins.html)
 */

/*
 * 知识卡片（会重复出现）
 *
 * Pinia 的 Options Store 和 Vuex 很像：state、getters、actions。
 * storeToRefs 只解构 state/getter；action 仍从 store 上调用。
 * $patch 适合一次改多个字段，或恢复一组默认设置。
 */

import { defineStore } from 'pinia'

/**
 * Options Store：适合“字段少、行为简单”的设置。
 * 它会被 08-pinia/pinia.js 的持久化插件自动保存到 localStorage['vue3-api-console-v1']。
 *
 * 第一个参数 'settings' 是 store id：
 * - 组件里不需要再传 id，`useSettingsStore()` 会自动找到它；
 * - 持久化插件用它作为 localStorage 快照里的键名。
 */
export const useSettingsStore = defineStore('settings', {
  // state 写成函数：每次创建 store 都返回一份新对象，避免不同 pinia 实例共享同一个引用。
  state: () => ({
    // 紧凑模式：响应区用更小的字号/高度（由 ResponsePanel 的 .compact 类实现）。
    compact: false,
    // 请求超时（毫秒）。HomeView 会把它传给 useRequestRunner，超时后 abort。
    timeout: 10000,
  }),
  actions: {
    toggleCompact() {
      // Options Store 的 action 里的 this 就是 store 本身，所以能直接 this.xxx 读写 state。
      // （这也是它不能写成箭头函数的原因。）
      this.compact = !this.compact
    },
    setTimeout(value) {
      // 统一在这里夹范围，页面就不必重复校验：
      //   Number(value) || 10000  → 空串/NaN/0 都回落到 10000
      //   Math.max(1000, …)       → 下限 1 秒
      //   Math.min(60000, …)      → 上限 60 秒
      this.timeout = Math.min(60000, Math.max(1000, Number(value) || 10000))
    },
    reset() {
      // 用 $patch 一次改多个字段，避免写三次赋值。
      this.$patch({ compact: false, timeout: 10000 })
    },
  },
})
