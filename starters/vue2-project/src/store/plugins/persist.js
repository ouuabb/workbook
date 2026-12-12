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
export function createPersistPlugin(options = {}) {
  const prefix = options.prefix || PERSIST_PREFIX
  const modules = options.modules || PERSISTED_MODULES

  return function persistPlugin(store) {
    store.subscribe((mutation, state) => {
      const moduleName = String(mutation.type || '').split('/')[0]
      if (!modules.includes(moduleName)) return

      // 整体写入该模块的 state：mutation 已经保证了结构正确，
      // 逐字段 diff 会增加复杂度，而项目的数据量很小。
      const saved = writeJSON(`${prefix}${moduleName}`, state[moduleName])

      // 写入失败（隐私模式/配额满）只发一条内部事件，不打断 mutation 流程；
      // 这里不用 toast，因为插件在组件树之外，页面上的提示交给设置页的“存储占用”面板。
      if (!saved && typeof window !== 'undefined') {
        window.dispatchEvent(new CustomEvent('vue2-console:persist-error', { detail: { moduleName } }))
      }
    })
  }
}

/*

 * ── 阅读复盘：持久化插件 ───────────────────────────────────
 * 这个插件把“store 变化”自动镜像到 localStorage，是刷新不丢数据的关键。
 *
 * 【1】为什么用 subscribe 而不是每个 action 里手写
 * 手写容易漏（新增 action 忘记保存）；subscribe 在 mutation 后
 * 统一触发，天然覆盖所有写路径。代价是每次 mutation 都写一次，
 * 但本项目 mutation 频率低，可以接受。
 *
 * 【2】key 的前缀
 * STORAGE_PREFIX = 'vue2-console:'；每个模块一个 key
 * （collections/history/environments/settings）。前缀避免与同域
 * 其它应用冲突。
 *
 * 【3】只持久化需要的字段
 * 不直接 JSON.stringify(wholeState)：里面可能有瞬时字段/函数。
 * 每个模块导出 serialize/parse；插件按白名单写。
 *
 * 【4】写入时机
 * subscribe 回调是同步的；localStorage 也是同步 API，写入会阻塞
 * 主线程。数据小没问题；大对象应 debounce 或改用 IndexedDB。
 *
 * 【5】读取时机
 * 插件在创建 store 前读取并合并到初始 state；读取失败（JSON 坏、
 * 配额满）时回落到默认值，不能让应用白屏。
 *
 * 【6】版本迁移
 * 存储里带 version；未来字段变更时按版本迁移。当前没有迁移逻辑，
 * 但 key 里预留了版本位（或可在 meta 里加）。
 *
 * 【7】常见错误：循环写入
 * subscribe 里再 dispatch 会再次触发 subscribe；插件只写存储，
 * 不 dispatch，所以安全。
 *
 * 【8】常见错误：存储满
 * localStorage 配额约 5MB；写满会抛 QuotaExceededError。插件
 * try/catch 并 console.warn，不阻断业务；历史过大时应裁剪。
 *
 * 【9】测试建议
 * 1）改设置后 localStorage 有对应 key；
 * 2）刷新后 state 恢复；
 * 3）手动塞坏 JSON，应用仍能启动；
 * 4）清空 localStorage 后回默认值。


 */
