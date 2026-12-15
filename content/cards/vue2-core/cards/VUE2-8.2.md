---
id: VUE2-8.2
title: 具名插槽
series: 8
project_refs:
  - starters/vue2-project/src/components/AppPanel.vue
  - starters/vue2-project/src/components/EmptyState.vue
coverage_level: exercised
verification: 练习版 AppPanel.vue:14 的 @todo；父组件分别填充 header/footer 具名插槽
---

# VUE2-8.2 具名插槽

## 概念

- 子组件用 `<slot name="footer">` 声明具名出口；没有 name 的是默认插槽。
- 父组件 Vue 2.6+ 用 `<template v-slot:footer>...</template>`；只有默认插槽可简写 `v-slot`。
- 旧语法 `<template slot="footer">` 或元素上 `slot="footer"` 仍兼容，但已废弃。
- 具名插槽的内容不会进入默认插槽；未匹配的内容会被丢弃（不会自动兜底）。

## 最小示例

```vue
<!-- MyPanel.vue -->
<template>
  <section class="panel">
    <header class="panel__header">
      <slot name="header">{{ title }}</slot>
    </header>
    <div class="panel__body"><slot /></div>
    <footer v-if="$slots.footer" class="panel__footer">
      <slot name="footer" />
    </footer>
  </section>
</template>

<script>
export default {
  name: 'MyPanel',
  props: { title: { type: String, default: '' } }
}
</script>
```

```vue
<!-- 父组件 -->
<MyPanel title="环境变量">
  <template v-slot:header>
    <h3>环境变量</h3>
  </template>
  <p>共 {{ variables.length }} 项</p>
  <template v-slot:footer>
    <MyButton @click="save">保存</MyButton>
  </template>
</MyPanel>
```

## 边界与常见错误

- `v-slot` 只能写在 `<template>` 或组件标签上，写在普通元素上会编译报错。
- 具名插槽名大小写敏感；HTML 模板会转小写，SFC 中也应统一 kebab-case。
- `$slots.footer` 只在父组件传了 footer 时存在；用它控制 footer 容器是否渲染。
- 默认插槽简写 `v-slot` 与具名插槽不能同时写在同一个 `<template>` 上。

## 项目落点

- `starters/vue2-project-exercises/src/components/AppPanel.vue:14` 的 8.1.2 练习：增加 `header` 与 `footer` 具名插槽，并用 `$slots` 控制容器。
- `starters/vue2-project/src/components/EmptyState.vue` 预留 `icon` 具名插槽替换默认图标。

## 补充：动态插槽名与语法限制（VUE2-15.5 并入）

- 动态插槽名（2.6+）：`<template v-slot:[dynamicName]>...</template>`，`dynamicName` 是父级 data/computed 求值出的字符串；简写 `<template #[dynamicName]>`。这适合“插槽名由配置决定”的表格/表单渲染器，但会增加模板可读性成本，仅在确实需要动态时使用。
- 具名插槽可以同时有默认内容：`<template v-slot:header>...</template>` 与直接写在组件内的内容（归入 default）可以并存；子组件中未匹配的插槽内容会被丢弃（不会报错，容易被误以为渲染失败），需保证 `name` 一致。
- `v-slot` 只能用在 `<template>` 或组件标签上，不能用在普通 HTML 元素上；一个 `<template>` 只能对应一个插槽名，不能把多个具名插槽合并到一个 template；`v-slot` 是 2.6+ 语法，2.5 及以前用 `slot="name"`（普通插槽）或 `slot-scope`（作用域插槽）。
- 旧语法 `slot="header"` 不能与 `v-slot:header` 在同一个组件上混用；旧 `slot-scope` 的作用域写法是 `slot-scope="props"` 配合 `<template slot="name" slot-scope="props">`，与 `v-slot` 不能混用，且二者不能在同一元素上并存。
- `v-slot:default` 可以在组件标签上直接写为 `v-slot="props"`（默认插槽的简写）；如果组件标签上同时用具名插槽，则默认插槽仍需 `<template v-slot:default>` 包裹（或把内容直接写在组件标签内，但不能再给组件标签加 `v-slot`）。
- 动态插槽名的表达式结果必须是合法插槽名；in-DOM 模板中属性名大小写会被规范化为小写，可能导致 `slotName` 不匹配，SFC 中无此问题。Vue 2 没有 `v-slots` / JSX 插槽对象语法，不要把 Vue 3 用法带入。

官方链接：[Vue 2 指南：具名插槽](https://v2.cn.vuejs.org/v2/guide/components-slots.html#%E5%85%B7%E5%90%8D%E6%8F%92%E6%A7%BD)、[Vue 2 指南：动态插槽名](https://v2.cn.vuejs.org/v2/guide/components-slots.html#%E5%8A%A8%E6%80%81%E6%8F%92%E6%A7%BD%E5%90%8D)、[Vue 2 API：v-slot](https://v2.cn.vuejs.org/v2/api/#v-slot)。

## 自测

1. 默认插槽与具名插槽在模板写法上的区别？
2. 父组件传了未声明的插槽名会怎样？
3. 如何只在父组件传了 footer 时才渲染 footer 容器？
