---
id: VUE2-1.1
title: 插值表达式与文本输出
series: 1
project_refs:
  - starters/vue2-project/src/views/DashboardView.vue
  - starters/vue2-project/src/components/AppShell.vue
coverage_level: referenced
verification: 对照 Vue 2 官方文档「模板语法 → 插值」，在 DashboardView 中观察 {{ }} 的渲染结果
---

# VUE2-1.1 插值表达式与文本输出

## 概念

- Vue 2 用双大括号 `{{ }}` 把**表达式**的结果渲染成文本，表达式里可以写三元、算术、字符串方法，不能写语句。
- 数据来自实例的 `data`、`props`、`computed`、`methods` 返回值；模板会随依赖变化自动更新。
- `v-text` 等价于把整个 `textContent` 设为表达式的值；`v-html` 把结果当 HTML 插入，**不转义**。
- 插值只用于**文本位置**；HTML 属性里不能用 `{{ }}`，必须用 `v-bind`（见 VUE2-1.2）。

## 最小示例

```vue
<template>
  <div>
    <p>集合：{{ collection.name }}</p>
    <p>请求数：{{ requests.length }} 条</p>
    <p>{{ loading ? '加载中…' : '已完成' }}</p>
    <p v-text="summary"></p>
    <!-- 只有可信内容才用 v-html -->
    <div v-html="renderedNote"></div>
  </div>
</template>

<script>
export default {
  name: 'CollectionSummary',
  props: {
    collection: { type: Object, required: true },
    requests: { type: Array, default: () => [] }
  },
  data() {
    return { loading: false, summary: '共 3 个集合', renderedNote: '<b>已保存</b>' }
  }
}
</script>
```

## 边界与常见错误

- `{{ }}` 写进属性会原样输出：`<a href="{{ url }}">` 在 Vue 2 里无效，应写 `:href="url"`。
- `v-html` 会执行字符串里的标签，用户输入直接渲染就是 XSS；项目里只对可信的静态片段使用。
- 表达式只能是**单个表达式**：`{{ if (ok) '是' }}` 会编译失败，改用三元或 computed。
- `undefined`、`null` 插值会渲染为空字符串；对象直接插值会得到 `[object Object]`，应取具体字段。

## 项目落点

- `starters/vue2-project/src/views/DashboardView.vue` 用插值展示统计数字与最近请求。
- `starters/vue2-project/src/components/AppShell.vue` 用插值渲染当前路由标题、时间与连接状态。

## 自测

1. 为什么 `<div title="{{ name }}">` 不生效？改成什么？
2. `v-text` 与 `v-html` 在安全性上的差别是什么？
3. 写出一个只靠三元表达式在模板里显示「有/无」的例子。
