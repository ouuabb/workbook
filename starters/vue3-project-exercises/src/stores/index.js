/**
 * 本文件教什么：
 *   1. Pinia 怎么创建（`createPinia()`）以及插件怎么注册（`pinia.use()`）。
 *   2. 一个最小的持久化插件：store 创建时读快照恢复，`$subscribe` 里把最新状态写回 localStorage。
 *   3. 为什么恢复快照走每个 store 自己的 `hydrate()`，而不是 `store.$patch(saved)`。
 * API / 语法最小用法：
 *   ```js
 *   const pinia = createPinia()
 *   pinia.use(({ store }) => {
 *     const saved = readJSON(`${PREFIX}${store.$id}`, null)
 *     if (saved) store.hydrate?.(saved)
 *     store.$subscribe((_mutation, state) => writeJSON(`${PREFIX}${store.$id}`, state), { detached: true })
 *   })
 *   ```
 * 在数据流里起什么作用：
 *   状态层的地基。main.js 里 `app.use(pinia)` 之后，所有 `useXxxStore()` 都能拿到同一个实例；
 *   这里的插件把「store 变化 → localStorage」这条线接上，页面刷新后状态不丢。
 *   首次启动没有快照时，各 store 的初始值就是种子数据，插件什么也不做。
 * 常见错误：
 *   1. `$patch(saved)` 恢复数组 → Pinia 的合并策略会按下标递归合并，
 *      旧数组比新数组长时会残留尾巴（删掉的请求又回来了），所以这里改成显式 hydrate。
 *   2. `$subscribe` 不传 `{ detached: true }` → 订阅会绑到「调用它的组件」上，
 *      组件卸载后持久化静默失效。
 *   3. 在插件里 `useSettingsStore()` 等互相调用 → 容易踩到「store 还没安装完」的循环；
 *      插件只做本 store 的事，跨 store 依赖放进各 store 的 action。
 *   4. 每次变化都写整棵树 → 本项目状态很小可以接受；大数据量时要加防抖。
 * 相关文件：
 *   src/main.js（app.use(pinia)）、src/stores/*.js（各自的 hydrate 实现）、
 *   src/utils/storage.js（读写与前缀）、src/views/SettingsDataView.vue（重置时清 key）。
 * 阅读顺序：
 *   utils/storage.js → stores/index.js → stores/settings.js → stores/collections.js
 *   → stores/environments.js → stores/history.js。
 */
import { createPinia } from 'pinia'

import { PREFIX, readJSON, writeJSON } from '@/utils/storage'

/**
 * 持久化插件的工厂函数。
 * 为什么返回函数而不是直接 `pinia.use(...)`：测试或单独演示时可以再造一个实例。
 * @returns {(context: { store: import('pinia').Store }) => void}
 */
export function createPersistPlugin() {
  return ({ store }) => {
    // TODO [阶段 2 · 状态与持久化] @todo VUE3-2.3.4
    // 目标：实现「store 变化 → localStorage」的持久化插件，并在 store 创建时恢复快照
    // 输入：pinia 传入的 { store }；localStorage 里可能已有的 `vue3-console:<store.$id>` 快照
    // 输出：每次状态变化写回快照；有快照时调用 store.hydrate(saved)，没有则保留种子数据
    // 验收：改主题后刷新页面设置仍在；localStorage 出现 vue3-console:settings；删掉快照后回到种子数据
    // 提示：读状态用订阅回调的第二个参数 $state（不解构 store）；订阅必须传 { detached: true }
    //
    // 占位实现：既不读快照也不写回，刷新后一律回到种子数据（页面仍可正常打开）。
    const key = `${PREFIX}${store.$id}`
    void key
    void store
    void readJSON
    void writeJSON
  }
}

// 单例 pinia：整个应用只允许有一个，router 守卫、main.js、测试都从这里拿。
export const pinia = createPinia()

// 注册插件必须在 app.use(pinia) 之前或之后都可以，只要在第一次 useStore 之前。
pinia.use(createPersistPlugin())

/**
 * 调试提示（只写在注释里，不在运行时打印）：
 * 如果「改了数据但视图不动」，按三条线排查，别急着加 watch：
 *   ① 解构：`const { list } = store` 得到的是普通值，要用 `storeToRefs(store)`；
 *   ② 整体替换：`list = next` 换掉了代理对象，要改成 `list.splice(0, len, ...next)`；
 *   ③ 跨函数传值：把 store 里的对象传给普通函数后再改，代理还在就没事，
 *      但一旦在函数里 `JSON.parse(JSON.stringify(x))`，就是一份新数据了。
 *
 * 响应式丢失的三条排查线（对应卡片 2.3.4）：持久化订阅直接读 $state（不解构），
 * 各 store 用 splice 就地更新（不整体替换），导出的快照是纯数据（跨函数传值时有意切断代理）。
 * 这三条正好对应「解构 / 整体替换 / 跨函数传值」三个丢响应式的典型场景。
 */
export function describeReactivityPitfalls() {
  return [
    '解构 reactive 对象会丢响应式，改用 storeToRefs 或 toRefs',
    '整体替换 reactive 代理会丢响应式，改用 splice / Object.assign 就地更新',
    '跨函数传值时若复制成普通对象，后续修改不会回流到视图',
  ]
}
