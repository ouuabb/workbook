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
