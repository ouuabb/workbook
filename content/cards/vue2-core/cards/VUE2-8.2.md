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
<!-- AppPanel.vue -->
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
  name: 'AppPanel',
  props: { title: { type: String, default: '' } }
}
</script>
```

```vue
<!-- 父组件 -->
<AppPanel title="环境变量">
  <template v-slot:header>
    <h3>环境变量</h3>
  </template>
  <p>共 {{ variables.length }} 项</p>
  <template v-slot:footer>
    <AppButton @click="save">保存</AppButton>
  </template>
</AppPanel>
```

## 边界与常见错误

- `v-slot` 只能写在 `<template>` 或组件标签上，写在普通元素上会编译报错。
- 具名插槽名大小写敏感；HTML 模板会转小写，SFC 中也应统一 kebab-case。
- `$slots.footer` 只在父组件传了 footer 时存在；用它控制 footer 容器是否渲染。
- 默认插槽简写 `v-slot` 与具名插槽不能同时写在同一个 `<template>` 上。

## 项目落点

- `starters/vue2-project-exercises/src/components/AppPanel.vue:14` 的 8.1.2 练习：增加 `header` 与 `footer` 具名插槽，并用 `$slots` 控制容器。
- `starters/vue2-project/src/components/EmptyState.vue` 预留 `icon` 具名插槽替换默认图标。

## 自测

1. 默认插槽与具名插槽在模板写法上的区别？
2. 父组件传了未声明的插槽名会怎样？
3. 如何只在父组件传了 footer 时才渲染 footer 容器？
