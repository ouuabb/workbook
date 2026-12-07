/**
 * 阶段 08-settings · 设置与状态持久化
 *
 * 本文件职责：Pinia 插件：创建时恢复快照，$subscribe 时写回 localStorage。
 * 本阶段目标：完成设置页、Pinia 持久化插件，并对照 Options API 的 $refs / $parent。
 * 关键知识点：Options Store、$patch、$subscribe、插件、provide / inject、$refs / $parent
 * 阅读顺序：pinia.js → settings.js → SettingsView.vue → SettingsGeneralView.vue → OptionsApiLab.vue
 *
 * 练习版：先读本文件里的 TODO 和阶段 README，再补代码；卡住 20 分钟再对照参考版。
 */

import { createPinia } from 'pinia'

// TODO 阶段 09：补持久化插件。
//
// 目标：
// 1. 存储键使用 vue3-api-console-v1。
// 2. store 创建时按 store.$id 从 localStorage 恢复快照。
// 3. 用 store.$subscribe 把变化写回；使用 { detached: true }。
// 4. localStorage 读写失败时不要让应用崩溃。
//
// 参考版：starters/vue3-project/src/stores/index.js
// 注意：先自己写；不要直接复制。

export const pinia = createPinia()
