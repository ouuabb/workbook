/*
 * 本文件教什么：
 *   Vuex 持久化插件：监听每一次 mutation，把对应模块的 state 写入 localStorage。
 * API / 语法最小用法：
 *   const plugin = createPersistPlugin()
 *   new Vuex.Store({ modules, plugins: [plugin] })
 * 在数据流里起什么作用：
 *   store 是唯一数据源，插件是它的“旁路监听器”：
 *   mutation 改变 state → subscribe 回调拿到 mutation 类型 → 整体写入本地存储。
 *   初始化时 hydrateState() 反向读取，页面刷新后数据仍在。
 * 常见错误：
 *   1. 在 mutation 里直接 localStorage.setItem：mutation 必须是同步纯函数，
 *      且持久化失败会连带业务逻辑失败；
 *   2. 每次 mutation 都写全部模块：历史记录多时性能差，这里按模块拆键；
 *   3. 存储异常不吞掉：隐私模式下 setItem 抛错会中断整个 subscribe 回调。
 * 相关文件：
 *   src/utils/storage.js（读写封装）、src/store/index.js（注册插件）、src/store/modules/*.js。
 * 阅读顺序：
 *   src/utils/storage.js → 本文件 → src/store/index.js。
 */

import { readJSON, writeJSON } from '@/utils/storage'

// 与 utils/storage 的默认前缀保持一致；单独导出便于设置页展示键名。
export const PERSIST_PREFIX = 'vue2-console:'

// 需要持久化的模块名单。
// 为什么 ui 类状态不在此列（本项目即使有也不持久化）：侧边栏展开、Toast 队列等
// 属于“当前会话的临时状态”，刷新后从默认值开始更符合预期。
export const PERSISTED_MODULES = ['collections', 'history', 'environments', 'settings']

/**
 * 初始化：把本地存储里的快照读出来，交给 store 的各模块作为初始 state。
 * 某个模块没有快照时返回 null，由模块自己的工厂函数生成种子数据。
 */
export function hydrateState() {
  const snapshot = {}
  PERSISTED_MODULES.forEach((name) => {
    snapshot[name] = readJSON(`${PERSIST_PREFIX}${name}`, null)
  })
  return snapshot
}

/**
 * 工厂函数：每个 store 实例创建一个插件。
 * subscribe 的回调签名是 (mutation, state)，mutation.type 形如 `collections/ADD_COLLECTION`。
 * 用 type 前缀判断属于哪个模块，避免为每个模块写一个插件。
 */
// TODO [阶段 2 · 状态与持久化] @todo VUE3-4.1.8
// 目标：用 store.subscribe 监听 mutation，把对应模块写入 localStorage（前缀 vue2-console:），并返回停止订阅的函数
// 输入：mutation.type（形如 `collections/ADD_COLLECTION`）、store.state、prefix、modules 名单
// 输出：每个模块一个键 `vue2-console:collections|history|environments|settings`；函数返回值可取消订阅（Vuex 的 subscribe 返回 unsubscribe）
// 验收：切换环境后刷新页面激活环境仍是刚才那个；清空历史后刷新仍为空；调用 stopPersist() 后再改 state，localStorage 不再变化
// 提示：mutation.type.split('/')[0] 得到模块名；只在 modules 名单内才写；写失败（隐私模式/配额满）要吞掉异常，再派发 vue2-console:persist-error
export function createPersistPlugin(options = {}) {
  const prefix = options.prefix || PERSIST_PREFIX
  const modules = options.modules || PERSISTED_MODULES

  return function persistPlugin(store) {
    // 占位：不订阅、不写入。TODO 要求在这里 store.subscribe(...)，并 return unsubscribe。
    void store
    void prefix
    void modules
    return function stopPersist() {}
  }
}
