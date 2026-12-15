---
id: VUE2-3.1
title: computed 是什么
series: 3
project_refs:
  - starters/vue2-project/src/views/DashboardView.vue
  - starters/vue2-project/src/views/SettingsGeneralView.vue
coverage_level: referenced
verification: 在 DashboardView 中把统计值改成 computed，观察依赖变化时自动重算
---

# VUE2-3.1 computed 是什么

## 概念

- `computed` 声明**由响应式数据推导**的值；模板里像普通属性一样访问，不带括号。
- 每个 computed 是一个惰性 watcher：依赖不变时直接返回缓存，依赖变化时标记为脏，下次读取才重算。
- computed 默认只有 getter；需要双向绑定时可写 `get` / `set`，见 VUE2-3.4。
- computed 可以依赖 props、data、其他 computed、Vuex getters、路由对象；这些在 Vue 2 中都是响应式的。

## 最小示例

```vue
<template>
  <div>
    <p>总请求数：{{ totalRequests }}</p>
    <p>成功率：{{ successRate }}%</p>
    <p>最近一条：{{ latestRequest ? latestRequest.url : '暂无' }}</p>
  </div>
</template>

<script>
export default {
  name: 'DashboardStats',
  props: {
    history: { type: Array, default: () => [] }
  },
  computed: {
    totalRequests() {
      return this.history.length
    },
    successRate() {
      if (!this.history.length) return 0
      const ok = this.history.filter(item => item.status >= 200 && item.status < 300).length
      return Math.round((ok / this.history.length) * 100)
    },
    latestRequest() {
      return this.history[0] || null
    }
  }
}
</script>
```

## 边界与常见错误

- computed 里不要写副作用（发请求、改 state、`console.log` 依赖之外的变量）；它不是生命周期。
- computed 不能接收参数；需要参数时用「返回函数的 computed」或 methods。
- computed 依赖非响应式数据（如 `window.innerWidth`、普通模块变量）不会自动更新。
- 在 `data` 里写同名属性会与 computed 冲突，Vue 会告警且行为不可靠。

## 项目落点

- `starters/vue2-project/src/views/DashboardView.vue` 用 computed 汇总集合数、请求数与最近请求。
- `starters/vue2-project/src/views/SettingsGeneralView.vue` 用 computed 把 store 中的设置映射成表单可用的值。

## 自测

1. computed 和普通函数在模板里使用时，调用方式有什么不同？
2. 为什么 computed 里读 `Date.now()` 不会定时刷新？
3. 一个 computed 依赖另一个 computed，缓存如何生效？

## 官方文档

- [Vue 2 指南：计算属性](https://v2.cn.vuejs.org/v2/guide/computed.html)
