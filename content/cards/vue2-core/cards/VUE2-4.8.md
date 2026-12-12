---
id: VUE2-4.8
title: inheritAttrs 与多根节点限制
series: 4
project_refs:
  - starters/vue2-project/src/components/AppPanel.vue
  - starters/vue2-project/src/components/EmptyState.vue
coverage_level: exercised
verification: 练习版 AppPanel.vue:90 的 @todo；关闭 inheritAttrs 后确认属性不再落到根 section
---

# VUE2-4.8 inheritAttrs 与多根节点限制

## 概念

- Vue 2 组件**必须只有一个根元素**；多根节点会编译/运行时报错（Vue 3 才支持 Fragment）。
- `inheritAttrs: true`（默认）会把未声明为 prop 的属性自动加到根元素。
- 设为 `false` 后，属性不再自动落根，需在模板里 `v-bind="$attrs"` 指定真正接收的元素。
- 根元素同时接收 `class`/`style` 合并；`inheritAttrs: false` 不影响 class/style 的合并规则。

## 最小示例

```vue
<template>
  <div class="panel">
    <div class="panel__body">
      <input v-bind="$attrs" v-on="$listeners" />
    </div>
    <footer v-if="$slots.footer"><slot name="footer" /></footer>
  </div>
</template>

<script>
export default {
  name: 'SearchPanel',
  inheritAttrs: false,
  props: {
    title: { type: String, default: '' }
  }
}
</script>
```

## 边界与常见错误

- 模板里写两个并列根元素（如 `<header/><main/>`）在 Vue 2 中直接报错，必须包一层容器。
- `inheritAttrs: false` 后忘记绑定 `$attrs`，父组件传的 `id`、`data-*`、`aria-*` 会静默丢失。
- 把 `$attrs` 绑到多个元素会导致属性重复，应该只绑到语义上的目标元素。
- 根元素是组件（不是原生元素）时，属性会继续透传到那个组件的根，链路要逐层确认。

## 项目落点

- `starters/vue2-project-exercises/src/components/AppPanel.vue:90` 的 7.3.4 练习：关闭自动继承，把 `$attrs` 绑到面板内容区。
- `starters/vue2-project/src/components/EmptyState.vue` 保持单根，父组件的 `data-testid` 自动落到根节点。

## 自测

1. Vue 2 组件模板可以有多个根元素吗？
2. `inheritAttrs: false` 后属性去了哪里？
3. class/style 会进入 `$attrs` 吗？
