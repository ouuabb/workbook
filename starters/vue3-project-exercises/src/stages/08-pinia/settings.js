/**
 * 阶段 08-pinia · Pinia 专项：Store、插件与持久化
 *
 * 本文件职责：设置 Store：紧凑模式、请求超时、恢复默认。
 * 本阶段目标：完成设置页、Pinia 持久化插件，并对照 Options API 的 $refs / $parent。
 * 关键知识点：Options Store、$patch、$subscribe、插件、provide / inject、$refs / $parent
 * 阅读顺序：pinia.js → settings.js → SettingsView.vue → SettingsGeneralView.vue → OptionsApiLab.vue
 *
 * 练习版：本文件是骨架。state 与 3 个 action 的签名保留，函数体留成 TODO；
 * 你要补“切换紧凑模式、clamp 超时、用 $patch 恢复默认”，再完成 pinia.js 的持久化插件。
 * 卡住 20 分钟再对照参考版。
 *
 * 对应 zx 笔记（知识点说明优先引用这些笔记）：
 * - [Vue 3 的 setup 是什么](https://cordis.234.wiki/notes/dc9c6d0a-f1d0-4f5f-a661-d15f8636e9ae)
 * - [Vue 3 的 $refs、$parent 与 provide/inject](https://cordis.234.wiki/notes/ba9a2df2-7a05-4585-9688-a9ca7d2f97e0)
 * - [Vue 3 的 v-model 与 $attrs](https://cordis.234.wiki/notes/cc0df465-6f37-4bad-be4d-27530994060b)
 *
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
 * 它会被 src/stages/08-pinia/pinia.js 的持久化插件自动保存。
 *
 * TODO 总览（3 个）：toggleCompact、setTimeout、reset。
 * state 的字段名和默认值是持久化契约的一部分，不要改名/改默认值。
 */
export const useSettingsStore = defineStore('settings', {
  state: () => ({
    compact: false,
    timeout: 10000,
  }),
  actions: {
    /**
     * 切换响应区紧凑模式。
     * @returns {void}
     *
     * TODO：把 this.compact 取反。
     * 只取反，不要顺手改 timeout。
     */
    toggleCompact() {
      // TODO：布尔取反
    },

    /**
     * 设置请求超时（毫秒），需要把任意输入收敛到合法区间。
     * @param {number|string} value 用户输入或 store 恢复值
     * @returns {void}
     *
     * TODO：
     *   1. 先 Number(value) 转数字；
     *   2. 非法值（NaN）回退 10000；
     *   3. clamp 到 1000–60000（Math.min/Math.max）；
     *   4. 写回 this.timeout。
     * 页面失焦时会调用它，所以必须容错字符串和越界值。
     */
    setTimeout(value) {
      // TODO：Number 转换 → NaN 回退 10000 → clamp 1000–60000
    },

    /**
     * 恢复默认设置（设置数据页“恢复默认”调用）。
     * @returns {void}
     *
     * TODO：用 this.$patch({ compact: false, timeout: 10000 }) 一次改两个字段。
     * 不要写三次赋值，也不要直接替换整个 state。
     */
    reset() {
      // TODO：用 $patch 恢复两个默认值
    },
  },
})

/*
 * 练习指导 · 阶段 08（本文件是骨架，你要补 3 个 action）
 *
 * 本文件练什么：字段少、行为简单时，Options Store 比 Setup Store 更直白。
 *   state：compact（boolean）、timeout（number，毫秒）。
 *   actions 契约：
 *     toggleCompact() → void（布尔取反）
 *     setTimeout(value) → void（Number 转换后 clamp 到 1000–60000；非法值回 10000）
 *     reset() → void（$patch 一次恢复两个默认值）
 *
 * 页面层怎么配合：
 *   const settings = useSettingsStore()
 *   const { compact, timeout } = storeToRefs(settings)  // 只有 state/getter 能这样解构
 *   settings.setTimeout(5000)                          // action 直接调用
 *   App.vue 把整个 store provide 出去，ResponsePanel 读 compact。
 *
 * 验收：
 *   - 输入 500，失焦后变 1000；输入 999999，变 60000；输入 abc，回 10000；
 *   - 勾选紧凑模式，响应区高度变化；刷新后保持（阶段 08 pinia.js 插件完成后）；
 *   - 点“恢复默认”，两个字段同时回到 false / 10000；
 *   - 在 DevTools 里手动把 timeout 改成 42，再触发一次 setTimeout('abc')，仍回 10000。
 *
 * 常见错误：
 *   - 在模板里写 settings.timeout = 5000，绕过 clamp；
 *   - 解构 action：const { setTimeout } = settings（丢 this 绑定）；
 *   - 把 reset 写成三个赋值，漏掉一个字段；
 *   - clamp 顺序写反（先 min 后 max）导致大值被压成 1000；
 *   - 以为 storeToRefs 会把 action 变成 ref。
 *
 * 参考版：starters/vue3-project/src/stages/08-pinia/settings.js
 * 先按契约补完 3 个函数体，再完成 pinia.js 的持久化插件。
 */
