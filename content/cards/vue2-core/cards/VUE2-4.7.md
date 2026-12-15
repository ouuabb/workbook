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

## 补充：$listeners 与 .native 透传边界（VUE2-15.4 并入）

- `$listeners` 是组件实例属性，值为父作用域传入的所有监听器对象，**不包含 `.native` 修饰符的监听**（原生监听直接绑定在根元素上）；它在父组件重新渲染时保持响应式，可用于包装组件把所有事件透传给内部元素或子组件：`<div v-bind="$attrs" v-on="$listeners">`。
- 正确透传姿势：包装组件声明 `inheritAttrs: false`（见 VUE2-4.8），把 `$attrs` 绑到内部真正的输入/按钮元素，把 `$listeners` 用 `v-on="$listeners"` 绑到同一元素（或按需拆分，避免把 `input` 监听同时绑到包装根元素和内部 input 造成重复触发）。子组件 `$emit` 的自定义事件会通过 `$listeners` 中的函数传回父级，`$emit` 仍由内部组件正常触发。
- `.native` 监听器不进入 `$listeners`，因此 `v-on="$listeners"` 不能转发 `.native`；`@click.native` 绑在包装组件根元素上，若包装根节点是内部 `<input>` 的容器，原生 click 可能被父级容器捕获而不是 input。需要透明传递原生事件时，应让内部元素成为根节点，或用 `$attrs`/显式 prop 转发。
- `$listeners` 是对象，键为事件名（原样，不转换大小写），值为函数或函数数组；不要直接修改 `$listeners`，它由父模板决定。模板里写 `@update:title` 时键名带冒号，`$listeners['update:title']` 可访问；在 in-DOM 模板中事件名仍会遇到 HTML 小写化问题。
- 与 `$attrs` 一样，`$listeners` 不应被当作稳定业务数据依赖（如基于键名写条件逻辑）；它主要用于透明封装。Vue 3 中 `$listeners` 被移除并合并进 `$attrs`，Vue 2 项目仍需显式使用 `$listeners`。

官方链接：[Vue 2 API：vm.$listeners](https://v2.cn.vuejs.org/v2/api/#vm-listeners)、[Vue 2 指南：自定义事件](https://v2.cn.vuejs.org/v2/guide/components-custom-events.html)。

## 自测

1. `$attrs` 包含 `class` 和 `style` 吗？
2. `inheritAttrs: false` 后不写 `v-bind="$attrs"` 会怎样？
3. `$listeners` 与 `.native` 监听的区别？
