/*
 * 本文件教什么：
 *   localStorage 的薄封装：统一前缀、JSON 序列化、异常兜底、容量统计。
 * API / 语法最小用法：
 *   readJSON('vue2-console:settings', null)
 *   writeJSON('vue2-console:settings', { theme: 'dark' })
 *   listKeys('vue2-console:') // => [{ key, bytes }]
 * 在数据流里起什么作用：
 *   Vuex 持久化插件（src/store/plugins/persist.js）读写本地存储时只调用本文件；
 *   设置页的“数据”页签也用它展示占用了多少空间。
 * 常见错误：
 *   1. 直接 localStorage.setItem 存对象：浏览器会存成 '[object Object]'；
 *   2. 读写不包 try/catch：隐私模式或配额满时 setItem 抛异常，整个提交被中断；
 *   3. 键名不带前缀：与其他项目（vue3-console:）的数据混在一起，互相覆盖。
 * 相关文件：
 *   src/store/plugins/persist.js、src/views/SettingsDataView.vue。
 * 阅读顺序：
 *   src/utils/id.js → src/utils/format.js → 本文件 → src/store/plugins/persist.js。
 */

/**
 * 统一前缀。
 * 四个教学项目共用一个 localhost 域，如果都用 `settings` 这类裸键名，
 * 打开另一个项目时会读到别人的数据。前缀是项目级命名空间。
 */
export const STORAGE_PREFIX = 'vue2-console:'

/**
 * 读 JSON。
 * 任何异常都返回 fallback：localStorage 在隐私模式下可能直接抛 SecurityError，
 * 让它冒泡会阻断 store 初始化，页面白屏。
 */
export function readJSON(key, fallback = null) {
  try {
    const raw = window.localStorage.getItem(key)
    if (raw === null) return fallback
    return JSON.parse(raw)
  } catch (error) {
    // 解析失败说明本地数据已损坏（例如手动改过），返回 fallback 让种子数据兜底。
    return fallback
  }
}

/**
 * 写 JSON。
 * 返回布尔值而不是抛异常：持久化失败不影响本次会话的使用，
 * 上层可以据此提示“当前浏览器禁用了本地存储”。
 */
export function writeJSON(key, value) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value))
    return true
  } catch (error) {
    return false
  }
}

/**
 * 删除单键；用于“重置某一类数据”。
 */
export function removeKey(key) {
  try {
    window.localStorage.removeItem(key)
    return true
  } catch (error) {
    return false
  }
}

/**
 * 列出带前缀的键与大致字节数。
 * 字符串长度按 UTF-16 计算，中文会占 2 字节以上，这里只作为“占用趋势”展示。
 */
export function listKeys(prefix = STORAGE_PREFIX) {
  const result = []
  try {
    for (let index = 0; index < window.localStorage.length; index += 1) {
      const key = window.localStorage.key(index)
      if (!key || !key.startsWith(prefix)) continue
      const raw = window.localStorage.getItem(key) || ''
      result.push({ key, bytes: raw.length * 2 })
    }
  } catch (error) {
    return result
  }
  return result.sort((a, b) => a.key.localeCompare(b.key))
}

/**
 * TODO [阶段 2 · 状态与持久化] @todo VUE2-2.4
 * 目标：用 Object.freeze 冻结“只读种子快照”，避免 Vue 递归把常量变成响应式
 * 输入：含四个模块空值的对象
 * 输出：Object.isFrozen(FROZEN_EMPTY_SNAPSHOT) === true；尝试改属性在非严格模式静默失败
 * 验收：控制台执行 Object.isFrozen(FROZEN_EMPTY_SNAPSHOT) 为 true；Vue devtools 里该对象没有 getter/setter
 * 提示：Vue 2 初始化 data 时会跳过 frozen 对象；freeze 是浅冻结，嵌套对象需逐个处理
 * 占位：普通对象，仍可能被 Vue 递归观测或被误改。
 */
export const FROZEN_EMPTY_SNAPSHOT = {
  collections: [],
  history: [],
  environments: [],
  settings: null
}

/**
 * 深拷贝一个可序列化对象。
 * 用 JSON 往返而不是递归：本项目的数据只有普通对象/数组/字符串/数字，
 * 引入 structuredClone 会提高浏览器要求，手写递归又容易漏掉 Date。
 */
export function clone(value) {
  return JSON.parse(JSON.stringify(value))
}

/*
 * @card VUE2-1.7 自定义指令的典型用途是直接操作 DOM（聚焦、拖拽、权限显隐）；Vue 2 指令的 bind/inserted/update/unbind 与组件生命周期分离。
 */
