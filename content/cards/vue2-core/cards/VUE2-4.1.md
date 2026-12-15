---
id: VUE2-4.1
title: props 是什么与单向数据流
series: 4
project_refs:
  - starters/vue2-project/src/components/AppPanel.vue
  - starters/vue2-project/src/components/EmptyState.vue
coverage_level: exercised
verification: 练习版 AppPanel.vue:65 的 @todo；子组件修改 prop 时观察 Vue 2 告警
---

# VUE2-4.1 props 是什么与单向数据流

## 概念

- props 是父组件传给子组件的**只读输入**；子组件通过 `props` 选项声明，模板里像 data 一样使用。
- 数据流单向：父 → 子。子组件想改，应 `$emit` 事件让父组件改，而不是直接赋值。
- Vue 2 在开发环境会对「子组件直接修改 prop」发出警告；对象/数组 prop 的内部修改不会报错但同样不推荐。
- prop 名在模板中用 kebab-case（`request-id`），在 JS 中用 camelCase（`requestId`）。

## 最小示例

```vue
<!-- 父组件 -->
<template>
  <MyPanel title="请求详情" :collapsed="panelCollapsed" @toggle="panelCollapsed = !panelCollapsed">
    <p>{{ request.url }}</p>
  </MyPanel>
</template>

<!-- 子组件 MyPanel.vue -->
<template>
  <section class="panel">
    <header @click="$emit('toggle')">
      <h3>{{ title }}</h3>
    </header>
    <div v-show="!collapsed"><slot /></div>
  </section>
</template>

<script>
export default {
  name: 'MyPanel',
  props: {
    title: { type: String, required: true },
    collapsed: { type: Boolean, default: false }
  }
}
</script>
```

## 边界与常见错误

- 子组件里 `this.title = 'x'` 会告警且不生效；应 `$emit('update:title', 'x')` 配合 `.sync`。
- prop 是对象/数组时，父子共享同一引用；子组件原地修改会影响父组件，属于隐式双向绑定。
- 模板中写 `:requestId` 而不是 `:request-id` 在 DOM 模板（非 SFC）里可能失效；SFC 中 Vue 2 也不推荐驼峰属性名。
- prop 名不要与 data/computed 重名，否则 Vue 会告警并覆盖。

## 项目落点

- `starters/vue2-project-exercises/src/components/AppPanel.vue:65` 的 7.1.1 练习：声明 `title`、`collapsed` 两个 prop 并渲染插槽。
- `starters/vue2-project/src/components/EmptyState.vue` 通过 `title`、`description` prop 定制空态文案。

## 自测

1. 子组件为什么不能直接改 prop？
2. 对象 prop 被原地修改时，Vue 2 会告警吗？为什么仍然不推荐？
3. 模板里 prop 名的推荐写法是什么？

## 官方文档

- [Vue 2 指南：通过 Prop 向子组件传递数据](https://v2.cn.vuejs.org/v2/guide/components-props.html)
