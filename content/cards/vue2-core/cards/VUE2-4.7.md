---
id: VUE2-4.7
title: $attrs 与透传属性
series: 4
project_refs:
  - starters/vue2-project/src/components/AppInput.vue
  - starters/vue2-project/src/components/AppButton.vue
coverage_level: exercised
verification: 练习版 AppInput.vue:9 的 @todo；给组件传 placeholder/autocomplete 观察落到内部 input
---

# VUE2-4.7 $attrs 与透传属性

## 概念

- 父组件传给子组件、但**没有声明为 prop** 的属性会进入 `this.$attrs`（Vue 2.4+）。
- 默认情况下这些属性会自动加到子组件根元素上；要控制落点需 `inheritAttrs: false` + `v-bind="$attrs"`。
- `$attrs` 不含 `class` 与 `style`，它们由 Vue 单独合并到根元素。
- `$listeners` 收集父组件上的 `v-on` 监听（不含 `.native`），可 `v-on="$listeners"` 继续下传。

## 最小示例

```vue
<!-- MyInput.vue -->
<template>
  <label class="field">
    <span v-if="label">{{ label }}</span>
    <input
      class="field__input"
      :value="value"
      v-bind="$attrs"
      v-on="$listeners"
      @input="$emit('input', $event.target.value)"
    />
  </label>
</template>

<script>
export default {
  name: 'MyInput',
  inheritAttrs: false,
  props: {
    value: { type: [String, Number], default: '' },
    label: { type: String, default: '' }
  }
}
</script>
```

```vue
<!-- 使用：placeholder/autocomplete 不在 props 中，仍会落到 input -->
<MyInput v-model="keyword" label="搜索" placeholder="输入 URL" autocomplete="off" />
```

## 边界与常见错误

- `inheritAttrs: false` 只影响「自动加到根元素」，不会阻止 `$attrs` 存在；不手动绑定就彻底丢失。
- `$attrs` 在 Vue 2.4 之前不存在；老项目要用 `inheritAttrs` 需要确认版本（示例使用 Vue 2.7）。
- `v-bind="$attrs"` 与显式 `:value` 同时存在时，显式绑定顺序决定覆盖关系；把 `v-bind` 放前面更安全。
- `$listeners` 包含自定义事件监听，如果把内部 `@input` 与 `v-on="$listeners"` 混用，可能触发两次。

## 项目落点

- `starters/vue2-project-exercises/src/components/AppInput.vue:9` 的 7.3.3 练习：把 `placeholder`、`autocomplete`、`maxlength` 透传到内部 input。
- `starters/vue2-project/src/components/AppButton.vue` 把 `type`、`aria-*` 透传给原生 button。

## 自测

1. `$attrs` 包含 `class` 和 `style` 吗？
2. `inheritAttrs: false` 后不写 `v-bind="$attrs"` 会怎样？
3. `$listeners` 与 `.native` 监听的区别？
