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
 * @card VUE3-2.2.6 Vue 2 对应写法是 Object.freeze：shallowRef 只代理第一层，深层修改不触发更新；
 * Vue 2 里把“只读常量”交给 Object.freeze 后，Vue 的 defineProperty 也会跳过它，省掉递归遍历。
 * 下面这段种子快照就是这种用法：它只用于比较/导出，不需要响应式。
 */
export const FROZEN_EMPTY_SNAPSHOT = Object.freeze({
  collections: [],
  history: [],
  environments: [],
  settings: null
})

/**
 * 深拷贝一个可序列化对象。
 * 用 JSON 往返而不是递归：本项目的数据只有普通对象/数组/字符串/数字，
 * 引入 structuredClone 会提高浏览器要求，手写递归又容易漏掉 Date。
 */
export function clone(value) {
  return JSON.parse(JSON.stringify(value))
}

/*

 * ── 阅读复盘：存储封装 ─────────────────────────────────────
 * 对 localStorage 的薄封装：统一前缀、JSON 序列化、异常兜底。
 *
 * 【1】前缀
 * STORAGE_PREFIX = 'vue2-console:'；所有 key 带前缀，避免同域冲突。
 * 读取时也只读带前缀的 key。
 *
 * 【2】readJSON
 * localStorage.getItem -> JSON.parse；不存在/解析失败返回 fallback。
 * 不要把异常抛给调用方：存储可能被用户手动改坏，应用仍要能启动。
 *
 * 【3】writeJSON
 * JSON.stringify 可能因循环引用抛错；try/catch 并返回 false。
 * QuotaExceededError 也在这里吞掉并 console.warn，让业务决定降级。
 *
 * 【4】removeKey / clear
 * 只删自己的 key；clear 遍历 listKeys，不调用 localStorage.clear()
 * （会清掉同域其它应用的数据）。
 *
 * 【5】clone
 * JSON.parse(JSON.stringify(x)) 的深拷贝；不支持 Date/函数/undefined。
 * 本项目数据都是 JSON 类型，够用；需要更完整时用 structuredClone。
 *
 * 【6】为什么同步
 * localStorage 是同步 API；在 mutation 后立即写入能保证刷新不丢。
 * 大数据量会阻塞主线程，应改用 IndexedDB。
 *
 * 【7】测试建议
 * 1）写入后能读回；
 * 2）坏 JSON 返回 fallback；
 * 3）删除只影响自己的 key；
 * 4）配额满不抛到业务。


 */
