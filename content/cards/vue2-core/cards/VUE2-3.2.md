---
id: VUE2-3.2
title: computed 的缓存机制
series: 3
project_refs:
  - starters/vue2-project/src/components/ResponsePanel.vue
  - starters/vue2-project/src/views/DashboardView.vue
coverage_level: exercised
verification: 练习版 ResponsePanel.vue:186 的 @todo；在页面上切换 tab 观察格式化结果不重复计算
---

# VUE2-3.2 computed 的缓存机制

## 概念

- computed 的 getter 第一次被读取时求值，并把结果缓存；之后读取直接返回缓存，直到依赖变化。
- 依赖变化时不会立刻重算，只是把 watcher 标记为 dirty；下一次读取才重新执行。
- 这意味着「模板中多次使用同一个 computed」只计算一次；换成 method 会每次渲染都调用。
- 缓存依赖的是**响应式读取**：getter 执行时碰到的 `this.xxx` 才会被收集为依赖。

## 最小示例

```vue
<template>
  <section>
    <pre>{{ formattedBody }}</pre>
    <p>字符数：{{ bodyLength }}</p>
    <button @click="refresh">刷新</button>
  </section>
</template>

<script>
export default {
  name: 'ResponseBody',
  props: {
    body: { type: String, default: '' },
    contentType: { type: String, default: 'application/json' }
  },
  data() {
    return { refreshToken: 0 }
  },
  computed: {
    formattedBody() {
      // 只有 body/contentType 变化时才重新格式化
      this.refreshToken // 显式依赖，点击刷新可强制重算
      if (this.contentType.includes('json')) {
        try {
          return JSON.stringify(JSON.parse(this.body), null, 2)
        } catch (error) {
          return this.body
        }
      }
      return this.body
    },
    bodyLength() {
      return this.formattedBody.length
    }
  },
  methods: {
    refresh() {
      this.refreshToken += 1
    }
  }
}
</script>
```

## 边界与常见错误

- 缓存不是永久的：依赖变化后第一次读取会重算，但重算发生在读取时，不是变化时。
- 依赖数组/对象时，只有整体引用变化或 Vue 能侦测到的变更才触发；`arr[0] = x` 不触发。
- 在 computed 里访问 `this.$refs.xxx` 不是响应式的，DOM 变化不会让 computed 失效。
- 用 `Date.now()`、`Math.random()` 的 computed 会被缓存，看起来「不刷新」；需要时加显式依赖（如上面的 refreshToken）。

## 项目落点

- `starters/vue2-project-exercises/src/components/ResponsePanel.vue:186` 的 3.1.2 练习：把响应体格式化改为 computed，切换 tab 时不重复解析。
- `starters/vue2-project/src/views/DashboardView.vue` 的统计值用 computed，模板多次读取只算一次。

## 自测

1. computed 依赖变化后，什么时候真正重算？
2. 为什么「模板里用 3 次同一个 computed」只执行一次 getter？
3. 怎样让一个含 `Date.now()` 的 computed 在点击按钮后刷新？

## 官方文档

- [Vue 2 指南：计算属性](https://v2.cn.vuejs.org/v2/guide/computed.html)
- [Vue 2 API：computed](https://v2.cn.vuejs.org/v2/api/#computed)
