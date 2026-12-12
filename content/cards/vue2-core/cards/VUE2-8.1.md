---
id: VUE2-8.1
title: 插槽基础与后备内容
series: 8
project_refs:
  - starters/vue2-project/src/components/AppPanel.vue
  - starters/vue2-project/src/components/EmptyState.vue
coverage_level: referenced
verification: 对照 Vue 2「插槽」文档；在 AppPanel 不传内容时观察后备文案
---

# VUE2-8.1 插槽基础与后备内容

## 概念

- `<slot>` 是内容分发出口；父组件写在子组件标签内的内容会替换 `<slot>`。
- `<slot>` 内部的内容是**后备内容**，父组件没传时才显示。
- 默认插槽可以出现多次，但同一份内容会被渲染多次；具名插槽按 name 匹配。
- 插槽内容是父组件作用域编译的，能访问父组件数据，不能直接访问子组件数据（作用域插槽除外）。

## 最小示例

```vue
<!-- AppPanel.vue -->
<template>
  <section class="panel">
    <header class="panel__header">{{ title }}</header>
    <div class="panel__body">
      <slot>
        <p class="panel__empty">暂无内容</p>
      </slot>
    </div>
  </section>
</template>

<script>
export default {
  name: 'AppPanel',
  props: { title: { type: String, default: '' } }
}
</script>
```

```vue
<!-- 父组件 -->
<AppPanel title="请求详情">
  <p>{{ request.url }}</p>
</AppPanel>
```

## 边界与常见错误

- 父组件写了空白/注释也算「传了内容」，后备内容可能不显示。
- 插槽内容在父组件作用域渲染，子组件 data 在默认插槽里不可见。
- 多个 `<slot>` 共用默认内容时，父组件只写一份会重复渲染。
- Vue 2.6 起推荐 `v-slot`；旧 `slot="name"` 语法仍可用，但不要在同一模板混用两套。

## 项目落点

- `starters/vue2-project/src/components/AppPanel.vue` 的默认插槽承载面板正文，未传时显示空态文案。
- `starters/vue2-project/src/components/EmptyState.vue` 用默认插槽放操作按钮。

## 自测

1. `<slot>` 里的后备内容何时显示？
2. 默认插槽内容能访问子组件 data 吗？
3. 为什么父组件写一个空行也可能让后备内容消失？
