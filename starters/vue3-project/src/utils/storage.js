/**
 * 本文件教什么：
 *   1. 前端持久化的最小实现：`localStorage` + `JSON.stringify/parse`，加上统一的 key 前缀。
 *   2. 为什么把读写包在本文件里：localStorage 有三类坑（隐私模式抛异常、JSON 坏了、容量满），
 *      集中处理一次，store 层就不用每处 try/catch。
 *   3. 前缀 `vue3-console:` 的作用：同一台机器上还有 vue2 参考版与练习版，
 *      前缀不同才不会互相覆盖；也能一次性列出本应用的全部 key。
 * API / 语法最小用法：
 *   ```js
 *   import { PREFIX, readJSON, writeJSON } from '@/utils/storage'
 *   writeJSON(`${PREFIX}collections`, { collections: [] })
 *   const saved = readJSON(`${PREFIX}collections`, null)
 *   ```
 * 在数据流里起什么作用：
 *   持久化层的唯一出口。Pinia 插件（src/stores/index.js）在 store 创建时读这里恢复快照，
 *   在 `$subscribe` 里把最新状态写回这里；「设置 → 数据」页的导出/导入/重置也复用它。
 * 常见错误：
 *   1. 直接 `JSON.parse(localStorage.getItem(k))` → key 不存在时 parse(null) 抛异常。
 *   2. 把响应式 Proxy 直接写进 localStorage → 某些场景会序列化出重复引用，
 *      所以写入前统一 JSON.stringify（Proxy 会被正常展开）。
 *   3. 生成快照后忘记版本号 → 以后种子结构变了，旧快照会让新代码拿到缺字段的数据。
 *      这里用 `SCHEMA_VERSION` 标记，数据结构不兼容时整体丢弃。
 *   4. 在 SSR / 无 window 环境直接访问 localStorage → 报 `localStorage is not defined`；
 *      本文件用 `hasStorage()` 兜底。
 * 相关文件：
 *   src/stores/index.js（持久化插件）、src/stores/*.js（各自的 hydrate 快照形状）、
 *   src/views/SettingsDataView.vue（导出/导入/重置）。
 * 阅读顺序：
 *   utils/id.js → utils/format.js → utils/storage.js → data/seed.js → api/http.js。
 */
// ────────────────────────────────────────────────────────────
// 存储工具补充说明
// 1. 所有键统一前缀，避免和同域其它应用冲突。
// 2. 读缓存失败一律返回 fallback，不让坏数据炸掉应用。
// 3. 导出文件带 app 与 schema 版本，便于未来迁移。
// ────────────────────────────────────────────────────────────


// 与 vue2 版、练习版区分开的命名空间前缀，规格要求原样保留。
export const PREFIX = 'vue3-console:'

// 快照结构版本：字段有不兼容变化时 +1，旧数据会被忽略并回落到种子。
export const SCHEMA_VERSION = 1

/**
 * 判断当前环境是否可用 localStorage。
 * 为什么用 try：Safari 无痕模式下 `localStorage` 存在但 setItem 会抛 QuotaExceededError，
 * 只有真正访问一次才知道能不能用。
 * @returns {boolean}
 */
function hasStorage() {
  try {
    const probe = `${PREFIX}__probe__`
    window.localStorage.setItem(probe, '1')
    window.localStorage.removeItem(probe)
    return true
  } catch {
    return false
  }
}

/**
 * 读一个 JSON 值；任何异常都返回 fallback，绝不把错误抛给调用方。
 * 为什么默认值是 null 而不是 {}：调用方需要用 null 区分「没存过」与「存了个空对象」。
 * @param {string} key 完整 key（含前缀）
 * @param {*} fallback 读不到时的返回值
 * @returns {*}
 */
export function readJSON(key, fallback = null) {
  if (!hasStorage()) return fallback
  try {
    const raw = window.localStorage.getItem(key)
    if (raw === null) return fallback
    return JSON.parse(raw)
  } catch {
    // JSON 坏了就把这一条删掉，避免每次启动都返回脏数据。
    try {
      window.localStorage.removeItem(key)
    } catch {
      /* 删除也失败时什么都不做，下一次读仍走 fallback */
    }
    return fallback
  }
}

/**
 * 写一个 JSON 值；容量满或隐私模式时只 warn，不影响页面。
 * 为什么返回 boolean：数据设置页要据此提示「浏览器不允许写入」。
 * @param {string} key 完整 key（含前缀）
 * @param {*} value 可被 JSON 序列化的任意值
 * @returns {boolean}
 */
export function writeJSON(key, value) {
  if (!hasStorage()) return false
  try {
    window.localStorage.setItem(key, JSON.stringify(value))
    return true
  } catch (error) {
    console.warn(`[storage] 写入 ${key} 失败：`, error)
    return false
  }
}

/**
 * 删除一个 key（重置某一块数据时使用）。
 * @param {string} key
 */
export function removeKey(key) {
  if (!hasStorage()) return
  try {
    window.localStorage.removeItem(key)
  } catch (error) {
    console.warn(`[storage] 删除 ${key} 失败：`, error)
  }
}

/**
 * 会话级读写：用 sessionStorage 保存「上一个路由」，关闭标签页即失效。
 * 单独一套 key 前缀，避免和持久化数据混在一起。
 * @param {string} key
 * @param {*} fallback
 * @returns {*}
 */
export function readSession(key, fallback = null) {
  try {
    const raw = window.sessionStorage.getItem(`${PREFIX}session:${key}`)
    return raw === null ? fallback : JSON.parse(raw)
  } catch {
    return fallback
  }
}

/**
 * 写会话级数据。容量很小，只放短字符串或小对象。
 * @param {string} key
 * @param {*} value
 */
export function writeSession(key, value) {
  try {
    window.sessionStorage.setItem(`${PREFIX}session:${key}`, JSON.stringify(value))
  } catch {
    /* sessionStorage 不可用时静默降级，不影响主流程 */
  }
}

/**
 * 列出本应用在 localStorage 里的全部 key。
 * 用途：数据设置页展示「占用了哪些键」，以及重置时逐个删除。
 * @returns {string[]}
 */
export function appKeys() {
  if (!hasStorage()) return []
  const keys = []
  for (let i = 0; i < window.localStorage.length; i += 1) {
    const key = window.localStorage.key(i)
    if (key && key.startsWith(PREFIX)) keys.push(key)
  }
  return keys.sort()
}

/**
 * 统计本应用占用的字节数（按 UTF-16 每字符 2 字节粗算）。
 * 为什么不用 Blob.size：localStorage 没有直接的体积 API，粗算足够提示用户。
 * @returns {{ bytes: number, keys: string[] }}
 */
export function storageUsage() {
  const keys = appKeys()
  let bytes = 0
  for (const key of keys) {
    try {
      bytes += (key.length + (window.localStorage.getItem(key) ?? '').length) * 2
    } catch {
      /* 单个 key 读失败就跳过，不影响总量统计 */
    }
  }
  return { bytes, keys }
}

/**
 * 把一组 store 快照拼成可导出的 JSON 文档。
 * 为什么带 `exportedAt` 与 `version`：导入时要判断来源，用户也可能手工拼文件。
 * @param {Record<string, unknown>} snapshots 形如 { collections: {...}, history: {...} }
 * @returns {string}
 */
export function buildExportFile(snapshots) {
  return JSON.stringify(
    {
      app: 'vue3-api-console',
      version: SCHEMA_VERSION,
      exportedAt: new Date().toISOString(),
      data: snapshots,
    },
    null,
    2,
  )
}
