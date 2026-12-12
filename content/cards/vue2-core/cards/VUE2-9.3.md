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

## 自测

1. 过滤器可以串联和传参吗？举一个例子。
2. 为什么 `v-model` 不能用过滤器？
3. Vue 3 中过滤器的替代方案是什么？
