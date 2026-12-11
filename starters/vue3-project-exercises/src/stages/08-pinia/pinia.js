/**
 * 阶段 08-pinia · Pinia 专项：Store、插件与持久化
 *
 * 本文件职责：Pinia 插件：创建时恢复快照，$subscribe 时写回 localStorage。
 * 本阶段目标：完成设置页、Pinia 持久化插件，并对照 Options API 的 $refs / $parent。
 * 关键知识点：Options Store、$patch、$subscribe、插件、provide / inject、$refs / $parent
 * 阅读顺序：pinia.js → settings.js → SettingsView.vue → SettingsGeneralView.vue → OptionsApiLab.vue
 *
 * 练习版：插件结构、存储键和读写函数签名已给好；恢复与订阅逻辑留成 TODO。
 * 对应 zx 笔记（知识点说明优先引用这些笔记）：
 * - [Vue 3 的 setup 是什么](https://cordis.234.wiki/notes/dc9c6d0a-f1d0-4f5f-a661-d15f8636e9ae)
 * - [Vue 3 的 $refs、$parent 与 provide/inject](https://cordis.234.wiki/notes/ba9a2df2-7a05-4585-9688-a9ca7d2f97e0)
 * - [Vue 3 的 v-model 与 $attrs](https://cordis.234.wiki/notes/cc0df465-6f37-4bad-be4d-27530994060b)
 *
 */

/*
 * ────────────────────────────────────────────────────────────
 * 练习指导 · 阶段 08（Pinia 持久化插件）
 * ────────────────────────────────────────────────────────────
 * 本文件练什么：插件在 store 生命周期的两个时间点介入——创建时恢复、变化后写回。
 *
 * 存储契约（不要改键名，阶段 08 的完成标准会检查，阶段 10 总验收也会复查）：
 *   localStorage['vue3-api-console-v1'] 是一个 JSON 对象：
 *   {
 *     "collections": { ...collections store 的 state... },
 *     "history":     { ...history store 的 state... },
 *     "environments":{ ...environments store 的 state... },
 *     "settings":    { "compact": false, "timeout": 10000 }
 *   }
 *   每个 key 就是 store.$id；值是 store 当前 state 的可序列化副本。
 *
 * 你手里已有的接口：
 *   - pinia.use(plugin)：注册插件。插件函数收到一个 context，本练习只用 context.store。
 *   - store.$id：store 的唯一 id（defineStore('settings') 里的 'settings'）。
 *   - store.$patch(partialState)：把一部分 state 合并回 store，适合恢复快照。
 *   - store.$subscribe(callback, options)：
 *       callback(mutation, state) —— mutation 描述这次改动，state 是改完的 state；
 *       options.detached: true —— 订阅不跟随组件销毁，store 活着就继续写。
 *
 * 你要补的 5 个步骤（对应源码里的 3 条 TODO；恢复与订阅都在插件体内）：
 *   1. readAll()：JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}')；
 *      用 try/catch 包住，解析失败（脏数据、隐私模式）返回 {}。
 *   2. writeAll(value)：JSON.stringify 后 setItem；失败时吞掉异常，
 *      让页面继续可用（本地存储不是关键路径）。
 *   3. pinia.use(({ store }) => {...}) 里的恢复：
 *      const saved = readAll()[store.$id]; if (saved) store.$patch(saved)。
 *      注意：先恢复再订阅，避免恢复动作又触发一次写入（不算错，但会多写一次）。
 *   4. 同一插件的订阅：store.$subscribe((_mutation, state) => {
 *        const next = readAll();                // 读最新整体，保留其他 store 的快照
 *        next[store.$id] = JSON.parse(JSON.stringify(state)); // 去掉 Proxy
 *        writeAll(next);
 *      }, { detached: true })
 *   5. 自测：改设置 → 刷新 → 值还在；清 localStorage → 刷新 → 回默认；
 *      故意写坏 localStorage 的值 → 刷新页面不白屏。
 *
 * 验收：
 *   - /settings/general 改超时或紧凑模式，刷新后保持；
 *   - DevTools → Application → Local Storage 只有 vue3-api-console-v1 一个键，
 *     且内部按 collections / history / environments / settings 分组；
 *   - 把该键改成非法 JSON 后刷新，应用仍能启动（回到默认值）；
 *   - 删除集合、发请求、重放之后刷新，三份数据都还在。
 *
 * 常见错误：
 *   - 每次写入用 {...state} 浅拷贝，嵌套数组/对象仍带 Proxy，JSON.stringify 报错或丢字段；
 *   - $subscribe 忘了 detached，离开页面后订阅被自动清理，后续改动不再持久化；
 *   - 恢复时直接把 saved 赋给 store.$state，覆盖掉 store 里新增的默认字段；
 *   - 没 try/catch，隐私模式 setItem 抛异常导致整个应用挂掉；
 *   - 自己另起一个 localStorage 键，和阶段 08 的“单键快照”完成标准对不上。
 *
 * 参考版：starters/vue3-project/src/stages/08-pinia/pinia.js
 *   （参考版把 readAll/writeAll 写在插件外部；本练习已保留同样的函数位置。）
 * ────────────────────────────────────────────────────────────
 */

import { createPinia } from 'pinia'

// 固定键名：所有 store 的快照都放在这一个键里，阶段 08 完成标准与阶段 10 总验收都按这个键检查。
const STORAGE_KEY = 'vue3-api-console-v1'

// TODO 阶段 08：读取整份快照。
// 输入：无；输出：普通对象（解析失败或没有数据时返回 {}）。
function readAll() {
  // 在这里实现
  return {}
}

// TODO 阶段 08：写回整份快照。
// 输入：value（普通对象）；输出：无。失败时不要让异常冒泡。
function writeAll(value) {
  // 在这里实现
}

export const pinia = createPinia()

// TODO 阶段 08：注册持久化插件。
// 输入：{ store }；输出：无。
// 两件事：创建时按 store.$id 恢复；之后用 $subscribe + { detached: true } 写回。
// 参考文件头的“你要补的 5 个位置”第 3、4 条。
pinia.use(({ store }) => {
  // 1. const saved = readAll()[store.$id]
  // 2. if (saved) store.$patch(saved)
  // 3. store.$subscribe((_mutation, state) => { ... }, { detached: true })
})
