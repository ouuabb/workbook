---
id: VUE2-3.3
title: computed 与 method 的取舍
series: 3
project_refs:
  - starters/vue2-project/src/views/HistoryView.vue
  - starters/vue2-project/src/components/ResponsePanel.vue
coverage_level: exercised
verification: 练习版 HistoryView.vue:338 的 @todo；构建通过并对比模板多次调用
---

# VUE2-3.3 computed 与 method 的取舍

## 概念

- computed 有缓存、无参数、依赖响应式数据；method 每次调用都执行、可传参、无缓存。
- 展示「由 state 推导的值」优先 computed；需要事件参数、副作用或命令式调用时用 method。
- method 在模板里要加括号：`{{ formatTime(item.at) }}`；computed 不加括号：`{{ formattedTime }}`。
- method 里读取的响应式数据不会建立「方法级缓存」，但会参与渲染依赖收集。

## 最小示例

```vue
<template>
  <ul>
    <li v-for="item in visibleHistory" :key="item.id">
      <span>{{ formatTime(item.at) }}</span>
      <span>{{ item.method }} {{ item.url }}</span>
      <button @click="remove(item.id)">删除</button>
    </li>
  </ul>
</template>

<script>
export default {
  name: 'HistoryList',
  props: {
    history: { type: Array, default: () => [] },
    keyword: { type: String, default: '' }
  },
  computed: {
    visibleHistory() {
      const keyword = this.keyword.trim().toLowerCase()
      if (!keyword) return this.history
      return this.history.filter(item => item.url.toLowerCase().includes(keyword))
    }
  },
  methods: {
    formatTime(value) {
      return new Date(value).toLocaleTimeString('zh-CN')
    },
    remove(id) {
      this.$emit('remove', id)
    }
  }
}
</script>
```

## 边界与常见错误

- 把带参数的格式化写成 computed 会拿不到参数：`computed: { format(value) {} }` 不是合法用法。
- 在 method 里做昂贵计算且模板循环调用，会每次渲染都重算；能缓存就提成 computed 或预计算。
- computed 的 getter 里调用 method 不会继承缓存，method 每次 getter 重算时都会执行。
- 事件处理函数不要写成 computed；computed 返回值不是函数时不能 `@click`。

## 项目落点

- `starters/vue2-project-exercises/src/views/HistoryView.vue:338` 的 3.1.3 练习：把过滤后的历史列表改为 computed，避免模板里反复 filter。
- `starters/vue2-project/src/components/ResponsePanel.vue` 的状态文案用 computed，时间格式化用 filter/method。

## 自测

1. 模板里 `{{ total }}` 与 `{{ total() }}` 分别对应什么？
2. 一个需要参数的格式化函数，应该放 computed 还是 method？
3. 为什么在 `v-for` 里调用 method 可能比 computed 更慢？

## 官方文档

- [Vue 2 指南：计算属性](https://v2.cn.vuejs.org/v2/guide/computed.html)
- [Vue 2 API：computed](https://v2.cn.vuejs.org/v2/api/#computed)
