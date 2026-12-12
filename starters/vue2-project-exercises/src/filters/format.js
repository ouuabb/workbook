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

// 时间：列表里用短格式，详情里用长格式，两个过滤器分开注册，避免在模板里传参数做分支。
Vue.filter('formatTime', formatTime)
Vue.filter('formatDateTime', formatDateTime)

// 耗时与大小：历史列表、响应面板都会用到。
Vue.filter('formatDuration', formatDuration)
Vue.filter('formatBytes', formatBytes)

// 状态码：0 表示没有响应，交给 formatStatus 统一转成“无响应”。
Vue.filter('formatStatus', formatStatus)

// TODO [阶段 10 · 设置与数据] @todo VUE3-10.1.1
// 目标：用 Vue.filter 注册截断过滤器，并在模板里以 `{{ url | truncate(64) }}` 使用
// 输入：任意字符串（URL、标题）与可选最大长度
// 输出：注册成功的全局过滤器 truncate；模板管道输出省略号截断文本
// 验收：仪表盘最近请求的 URL 超过 64 字符时显示 `…`；控制台没有 “Failed to resolve filter: truncate”；注册放在 new Vue 之前
// 提示：Vue 3 移除了过滤器，等价写法是方法 `{{ truncate(url, 64) }}` 或 computed；Vue 2 的管道本质是“对插值结果再调用一次函数”
// 占位：下面这行注册被注释，仪表盘 URL 列会因过滤器缺失显示为空。

// 长文本截断：URL 可能很长，列表里截断，详情页展示完整值。
// Vue.filter('truncate', truncate)

export default {
  formatTime,
  formatDateTime,
  formatDuration,
  formatBytes,
  formatStatus,
  truncate
}
