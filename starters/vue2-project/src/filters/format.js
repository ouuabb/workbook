/*
 * 本文件教什么：
 *   Vue 2 的全局过滤器注册：把纯函数包成模板里的 `{{ value | filterName }}` 语法。
 * API / 语法最小用法：
 *   Vue.filter('formatTime', formatTime)
 *   <time>{{ entry.at | formatTime }}</time>
 * 在数据流里起什么作用：
 *   模板拿到原始值（时间戳/毫秒/字节）后，通过管道交给过滤器得到展示文本；
 *   过滤器只做展示转换，不修改源数据，也不参与响应式依赖收集之外的逻辑。
 * 常见错误：
 *   1. 过滤器里访问 this：全局过滤器没有组件上下文，this 是 undefined；
 *   2. 把业务判断写进过滤器：展示层逻辑难测试，且同一规则在 JS 里无法复用；
 *   3. 注册顺序在 App 之后：首屏渲染时过滤器还不存在，控制台报解析失败。
 * 相关文件：
 *   src/utils/format.js（纯函数实现）、src/main.js（副作用导入）、各视图模板。
 * 阅读顺序：
 *   src/utils/format.js → 本文件 → src/views/HistoryView.vue。
 */

import Vue from 'vue'
import {
  formatTime,
  formatDateTime,
  formatDuration,
  formatBytes,
  formatStatus,
  truncate
} from '@/utils/format'

// @impl VUE2-1.1 模板插值：Vue 2 支持 `{{ at | formatTime }}` 这种管道过滤器语法，
// 它本质上是“对插值表达式的结果再调用一次函数”。Vue 3 移除了过滤器，
// 改用 `{{ formatTime(at) }}`（方法）或 `{{ formattedAt }}`（computed）。两种写法可读性接近，
// 但 Vue 3 的选择让模板表达式更接近普通 JavaScript，也让工具链更容易做类型检查。

// 时间：列表里用短格式，详情里用长格式，两个过滤器分开注册，避免在模板里传参数做分支。
Vue.filter('formatTime', formatTime)
Vue.filter('formatDateTime', formatDateTime)

// 耗时与大小：历史列表、响应面板都会用到。
Vue.filter('formatDuration', formatDuration)
Vue.filter('formatBytes', formatBytes)

// 状态码：0 表示没有响应，交给 formatStatus 统一转成“无响应”。
Vue.filter('formatStatus', formatStatus)

// 长文本截断：URL 可能很长，列表里截断，详情页展示完整值。
Vue.filter('truncate', truncate)

export default {
  formatTime,
  formatDateTime,
  formatDuration,
  formatBytes,
  formatStatus,
  truncate
}

/*

 * ── 阅读复盘：模板过滤器 ───────────────────────────────────
 * Vue 2 的 filter 用在插值/绑定里：{{ value | formatTime }}。
 * 它适合“纯展示格式化”，不适合有副作用或需要多参数的复杂逻辑。
 *
 * 【1】formatTime
 * ISO 字符串 -> “今天 14:03 / 昨天 / 3 天前 / 2026-01-01”。
 * 边界：59 秒内“刚刚”、1 小时内“N 分钟前”、24 小时内“N 小时前”。
 * 时区按浏览器本地时间，存储始终是 ISO（UTC）。
 *
 * 【2】formatDuration
 * 毫秒 -> “120ms / 1.2s / 2m 3s”。小于 1ms 显示“<1ms”，
 * 避免 0ms 让人以为没发请求。
 *
 * 【3】formatBytes
 * 字节 -> B/KB/MB，保留一位小数；0 显示 0 B。
 *
 * 【4】truncate
 * 超长 URL/文本截断并加省略号；按字符数而不是字节，中文更直观。
 *
 * 【5】prettyJson
 * 尝试 JSON.parse + stringify(,2)；失败返回原文本。用于响应体，
 * 不用于用户输入（避免把非 JSON 当错误）。
 *
 * 【6】为什么放在 filters 而不是 utils
 * utils/format.js 也有同名函数；filters 只是“注册到 Vue 的薄壳”，
 * 逻辑仍在 utils，方便单测。两处不要各写一套实现。
 *
 * 【7】常见错误：filter 里改数据
 * filter 会在每次渲染执行，改数据会造成循环/难排查。保持纯函数。
 *
 * 【8】常见错误：filter 依赖 this
 * filter 的 this 不是组件实例；需要组件状态时用 computed/method。
 *
 * 【9】测试建议
 * 1）刚刚/分钟/小时/日期四个边界；
 * 2）0ms、999ms、1.5s；
 * 3）坏 JSON 原样返回；
 * 4）中文截断不出现半个字符。


 */

// @card VUE2-9.3 过滤器 filters
// Vue 2 对应写法：Vue 2 支持 `{{ value | filterName }}` 与 `v-bind:attr="value | filterName"`；过滤器可串联、可传参。
