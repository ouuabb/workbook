---
id: VUE2-9.3
title: 过滤器 filters
series: 9
project_refs:
  - starters/vue2-project/src/filters/format.js
  - starters/vue2-project/src/views/HistoryView.vue
coverage_level: exercised
verification: 练习版 src/filters/format.js:41 的 @todo；模板中 | formatDuration 渲染为可读时长
---

# VUE2-9.3 过滤器 filters

## 概念

- Vue 2 支持 `{{ value | filterName }}` 与 `v-bind:attr="value | filterName"`；过滤器可串联、可传参。
- 注册方式：全局 `Vue.filter('name', fn)`，局部 `filters: { name: fn }`。
- 过滤器函数第一个参数是管道值，后续参数是模板里传的参数；应保持纯函数。
- Vue 3 已移除过滤器；Vue 2 项目可以用，但新代码更推荐 computed/method，便于迁移。

## 最小示例

```js
// src/filters/format.js
import Vue from 'vue'

export function formatDuration(ms) {
  if (!Number.isFinite(ms) || ms < 0) return '—'
  if (ms < 1000) return `${Math.round(ms)} ms`
  return `${(ms / 1000).toFixed(2)} s`
}

export function formatBytes(bytes) {
  if (!Number.isFinite(bytes) || bytes < 0) return '—'
  if (bytes < 1024) return `${bytes} B`
  return `${(bytes / 1024).toFixed(1)} KB`
}

Vue.filter('formatDuration', formatDuration)
Vue.filter('formatBytes', formatBytes)
```

```vue
<template>
  <span>{{ result.duration | formatDuration }}</span>
  <span>{{ result.size | formatBytes }}</span>
</template>
```

## 边界与常见错误

- 过滤器不能用于 `v-model`、`v-if` 的表达式位置；它只用于插值和 `v-bind`。
- 全局过滤器命名冲突会覆盖，团队要加前缀（如 `fmtDuration`）。
- 过滤器不是响应式的独立单元，依赖变化会随模板重渲染；但它不能做异步。
- 在 `v-for` 中大量使用过滤器没有缓存，复杂格式化应改为 computed 预计算。

## 项目落点

- `starters/vue2-project-exercises/src/filters/format.js:41` 的 10.1.1 练习：注册 `formatDuration` 全局过滤器并在响应面板使用。
- `starters/vue2-project/src/views/HistoryView.vue` 用 `formatTime` 过滤器展示历史时间。

## 补充：过滤器注册、管道与使用限制（VUE2-15.11 并入）

- 注册：全局 `Vue.filter('formatTime', fn)`，局部 `filters: { formatTime: fn }`；组件局部过滤器优先于同名全局过滤器。过滤器函数签名是 `(value, ...args)`，第一个参数是管道左侧的值，后续参数是模板中传入的实参；过滤器函数里的 `this` 是 `undefined`（不是组件实例），需要访问组件数据时把数据作为参数传入或在 computed/method 中调用。
- 管道：`{{ message | capitalize }}`、`{{ amount | currency('¥', 2) }}`、`{{ msg | filterA | filterB }}` 可链式，前一个过滤器的返回值作为后一个的 `value`。`v-bind:value="msg | format"`（2.1+）可用于属性绑定，`v-bind` 动态参数/`v-bind` 对象不能使用过滤器。
- 使用场景限制：过滤器只能用在**双大括号插值**和 **`v-bind` 表达式**中（2.1+），不能用于 `v-model`、`v-on`、`v-if`/`v-for`、`v-show`、`v-text`/`v-html` 等指令表达式，也不能用于 `v-bind:[filter]` 动态参数或 `v-bind="obj"` 的对象值；在 `v-model` 上写 `v-model="msg | trim"` 是编译错误/无效写法。
- 全局过滤器在 `Vue.filter` 重复注册同名时会覆盖；插件中注册过滤器时不要依赖“返回旧过滤器”的 getter 行为（`Vue.filter('x')` 仅取回已注册函数，未注册返回 `undefined`），也不要在业务中动态替换全局过滤器。
- 过滤器与 computed/method 的取舍：过滤器适合“纯格式化、无状态、可复用”的展示转换（时间、金额、字节、状态文案），项目 `starters/vue2-project/src/filters/format.js` 通过 `Vue.filter` 注册 `formatTime`/`formatDateTime`/`formatDuration`/`formatBytes`/`formatStatus`/`truncate`；需要缓存、依赖多个响应式值或有副作用时用 computed。Vue 3 已移除过滤器，迁移时全部改写为 computed/method 或全局格式化函数，但 Vue 2 项目不应提前混用 Vue 3 的写法。

官方链接：[Vue 2 指南：过滤器](https://v2.cn.vuejs.org/v2/guide/filters.html)、[Vue 2 API：Vue.filter](https://v2.cn.vuejs.org/v2/api/#Vue-filter)、[Vue 2 API：filters](https://v2.cn.vuejs.org/v2/api/#filters)。

## 自测

1. 过滤器可以串联和传参吗？举一个例子。
2. 为什么 `v-model` 不能用过滤器？
3. Vue 3 中过滤器的替代方案是什么？
