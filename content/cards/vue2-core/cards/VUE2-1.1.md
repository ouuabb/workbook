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
  name: 'SummaryPanel',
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
- `v-html` 会执行字符串里的标签，用户输入直接渲染就是 XSS；实际使用时只对可信的静态片段使用。
- 表达式只能是**单个表达式**：`{{ if (ok) '是' }}` 会编译失败，改用三元或 computed。
- `undefined`、`null` 插值会渲染为空字符串；对象直接插值会得到 `[object Object]`，应取具体字段。

## 项目落点

- `starters/vue2-project/src/views/DashboardView.vue` 用插值展示统计数字与最近请求。
- `starters/vue2-project/src/components/AppShell.vue` 用插值渲染当前路由标题、时间与连接状态。

## 补充：模板语法边界（VUE2-15.3 并入）

- `v-once`：元素及所有子节点只渲染一次，之后跳过更新；用于永不变化的静态标题/说明。不能包住表单、异步结果或依赖 store 更新的区域；与 `v-if` 组合时销毁重建会重新渲染一次。
- `v-pre`：跳过元素及子节点的编译，`{{ }}` 原样输出、内部指令不执行；用于展示 Vue 模板文本。它与 `v-once` 的区别是“根本不编译”，不是“只渲染一次”。
- `v-cloak`：实例编译完成前保留该属性，挂载后自动移除；配合 `[v-cloak] { display: none; }` 隐藏未编译的 `{{ }}`。只对运行时编译的模板有意义，项目使用预编译 SFC，通常不需要。
- 插值边界：`{{ }}` 内只能放单个表达式（三元、逻辑、算术、成员访问、方法调用），不能写 `var`、`if`、`for` 语句块；不要写赋值、`push` 等副作用。`{{ }}` 不能直接放在 HTML 属性里，属性用 `:attr="expr"`。
- 指令简写：`v-bind:href` → `:href`，`v-on:click` → `@click`，`v-slot:header` → `#header`（2.6+）。动态参数 `:[attrName]`、`@[eventName]` 也是 2.6+，参数表达式必须是字符串，`null` 移除绑定；in-DOM 模板中属性名会被小写化，不能用空格、引号等字符。
- 表达式只能访问实例上暴露的数据/方法及少量白名单全局对象，访问 `window`、`document` 不可用；复杂逻辑放 computed/methods。

官方链接：[Vue 2 模板语法](https://v2.cn.vuejs.org/v2/guide/syntax.html)、[v-once](https://v2.cn.vuejs.org/v2/api/#v-once)、[v-pre](https://v2.cn.vuejs.org/v2/api/#v-pre)、[v-cloak](https://v2.cn.vuejs.org/v2/api/#v-cloak)。

## 自测

1. 为什么 `<div title="{{ name }}">` 不生效？改成什么？
2. `v-text` 与 `v-html` 在安全性上的差别是什么？
3. 写出一个只靠三元表达式在模板里显示「有/无」的例子。
