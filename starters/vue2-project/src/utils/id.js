/*
 * 本文件教什么：
 *   ID 生成策略：不装 uuid 依赖，也能得到“足够唯一 + 可读”的字符串 ID。
 * API / 语法最小用法：
 *   createId('req') // => 'req-lq3k9a-1-7f2c'
 * 在数据流里起什么作用：
 *   集合、请求、KV 行、历史记录、环境都需要稳定 ID 作为列表 key 和路由参数。
 *   本文件是所有写入动作的“发号器”，本身不保存任何状态。
 * 常见错误：
 *   1. 用数组下标当 ID：删除中间项后，所有后续 ID 整体前移，历史记录会对错请求；
 *   2. 只用 Date.now()：同一毫秒内连续创建两条记录会撞 ID；
 *   3. 用 Math.random() 单独当 ID：刷新后可能重复，且调试时无法看出类型。
 * 相关文件：
 *   src/store/modules/*.js（所有新增动作）、src/data/seed.js（种子用固定 ID）。
 * 阅读顺序：
 *   src/utils/id.js → src/utils/format.js → src/utils/storage.js。
 */

// 递增计数器：同一毫秒内连续调用时，靠它把 ID 分开。
// 为什么不放 localStorage：ID 只需在一次会话内不冲突，跨会话的重复概率由时间戳兜底。
let sequence = 0

/**
 * 生成形如 `req-lq3k9a-1-7f2c` 的 ID。
 * 前缀让控制台里的数据一眼能看出类型；时间戳用 36 进制缩短长度；
 * 末段随机数只用于进一步降低碰撞概率，不作为唯一性依据。
 */
export function createId(prefix = 'id') {
  sequence += 1
  const timePart = Date.now().toString(36)
  const seqPart = sequence.toString(36)
  const randomPart = Math.random().toString(36).slice(2, 6)
  return `${prefix}-${timePart}-${seqPart}-${randomPart}`
}

/**
 * 仅用于测试或“重置数据后”的可预测状态。
 * 生产代码不需要调用它；暴露出来是为了在浏览器控制台里复现问题时能重置序列。
 */
export function resetIdSequence() {
  sequence = 0
}

/*

 * ── 阅读复盘：ID 生成 ──────────────────────────────────────
 * 前端本地数据没有数据库自增，需要稳定、低碰撞的 id。
 *
 * 【1】格式
 * 前缀 + 时间戳 + 序号 + 随机串，例如 req-lx2k9-3-a1b2。
 * 时间戳保证大致有序，序号解决同毫秒并发，随机串降低多标签页碰撞。
 *
 * 【2】为什么不用 crypto.randomUUID
 * 兼容性与测试环境；randomUUID 在非安全上下文不可用。
 * 本项目 id 只用于前端 key/路由，不需要密码学强度。
 *
 * 【3】resetIdSequence
 * 测试用：每个用例前重置序号，断言 id 可预测。生产不要调用。
 *
 * 【4】常见错误：用 index 当 id
 * 删除/重排后失效；id 一旦生成就不变。
 *
 * 【5】测试建议
 * 1）连续生成 100 个不重复；
 * 2）同毫秒内序号递增；
 * 3）前缀正确。


 */
