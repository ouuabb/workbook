/**
 * 本文件教什么：
 *   1. 前端如何生成「够用就好」的唯一 id：时间戳 + 随机串，不引第三方 uuid 包。
 *   2. 为什么 id 要带前缀：`col_` / `req_` / `kv_` 一眼能看出类型，调试时不用猜。
 *   3. 纯函数工具应该长什么样：不依赖 Vue、不依赖 DOM，输入输出都确定。
 * API / 语法最小用法：
 *   ```js
 *   import { uid } from '@/utils/id'
 *   const collection = { id: uid('col'), name: '新集合' }
 *   ```
 *   也可以用它生成 KV 行、历史条目的 id：`uid('kv')`、`uid('his')`。
 * 在数据流里起什么作用：
 *   用户动作（新建集合 / 新增请求 / 新增一行 header）到达 store 之前，
 *   先在这里拿到一个稳定 id；之后路由参数、本地存储、历史记录都靠这个 id 关联。
 *   它不产生响应式，也不持久化，只负责「造名字」。
 * 常见错误：
 *   1. 用数组下标当 id → 删除中间一项后，剩余项的 id 全变，选中状态与路由一起错位。
 *   2. 只用 `Date.now()` → 同一毫秒内创建两条记录会得到相同 id。
 *   3. 用 `Math.random()` 当唯一键 → 有碰撞概率且不可读，排查时无法区分类型。
 *   4. 在 id 里塞入中文或空格 → 拼进 URL 后需要转义，徒增麻烦。
 * 相关文件：
 *   src/stores/collections.js（集合与请求 id）、src/stores/history.js（历史 id）、
 *   src/components/KeyValueEditor.vue（KV 行 id）。
 * 阅读顺序：
 *   utils/id.js → utils/format.js → utils/storage.js → data/seed.js → api/http.js。
 */

// 36 进制的随机后缀：比 Math.random().toString(16) 短，可读性更好。
// 只取 6 位，配合毫秒时间戳，单机单页面的碰撞概率可以忽略。
function randomSuffix() {
  return Math.random().toString(36).slice(2, 8)
}

/**
 * 生成形如 `col_m3k2x1_9f8a2b` 的 id。
 * 为什么把时间戳放中间：同一批数据排序时能看出创建先后，且前缀固定便于 grep。
 * @param {string} prefix 类型前缀，例如 col / req / kv / his / env
 * @returns {string}
 */
export function uid(prefix = 'id') {
  return `${prefix}_${Date.now().toString(36)}_${randomSuffix()}`
}

/**
 * 截断 id 用于界面展示（历史列表里 id 太长会撑破布局）。
 * 为什么不直接用 css 截断：title 里要给出完整值，这里统一处理更省事。
 * @param {string} value 原始 id
 * @param {number} keep 保留前多少位
 * @returns {string}
 */
export function shortId(value, keep = 10) {
  const text = String(value ?? '')
  return text.length <= keep ? text : `${text.slice(0, keep)}…`
}

/**
 * 判断一个字符串是否像本项目生成的 id。
 * 用途：导入 JSON 时校验字段，避免把用户随手写的名字当成 id 使用。
 * @param {string} value
 * @returns {boolean}
 */
export function isAppId(value) {
  return /^[a-z]{2,4}_[a-z0-9]+_[a-z0-9]{4,8}$/.test(String(value ?? ''))
}
