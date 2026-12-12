## 概念

`inheritAttrs` 控制“没被 props 消费的属性是否自动落到根元素”，默认是 true。设为 false 只关闭自动落点，`$attrs` 里的内容一点没少，仍需自己绑定。

典型用法是包装原生控件：外层组件接收 `placeholder`、`type`、`aria-label`，模板里把它们绑到内部 `input`。这样属性不会落在包裹的 label 或 div 上，语义和可访问性都正确。

Vue 3 把未声明的事件监听器也放进 `$attrs`，所以 `v-bind='$attrs'` 一次就能同时透传属性和 `@focus` 这类监听。Vue 2 则要分开写 `v-bind='$attrs'` 和 `v-on='$listeners'`。

选择哪种方式取决于根元素是否就是目标元素：根就是 input 时保留默认最省事；根是包装层时关闭自动透传并手动绑定，落点才可控，排查也更快。

## 最小示例

```vue
<script setup>
defineOptions({ inheritAttrs: false })
defineProps({ label: { type: String, required: true } })
</script>

<template>
  <label class='field'>
    <span>{{ label }}</span>
    <input v-bind='$attrs' />
  </label>
</template>
```

父级写 `<TextField label='邮箱' type='email' @focus='onFocus' />`，type 和 focus 都落到 input 上。

## 边界与常见错误

- 只写 `inheritAttrs: false` 却忘了 `v-bind='$attrs'`，所有透传属性直接丢失。
- 忘了关闭自动透传又手动绑定，属性在根元素和内部元素上各出现一次。
- 把 `$attrs` 绑到组件而不是原生元素，属性会继续向下透传，落点变得不可控。
- 多根节点组件没有自动透传，必须显式绑定，否则开发环境警告。
- 在 Vue 2 里只写 `v-bind='$attrs'`，事件监听器留在 `$listeners` 中，`@focus` 不会生效。
- Vue 3.3 之前没有 `defineOptions`，需要在普通 `<script>` 里写 `inheritAttrs: false`，两个 script 块不能互相替代。

## 项目落点

- vue3 参考版 `vue3-project/src/components/AppButton.vue`：`defineOptions({ name: 'AppButton', inheritAttrs: false })`，模板把 `v-bind='$attrs'` 绑到原生 button，`type`、`aria-*` 都落在按钮上。
- vue3 参考版 `vue3-project/src/components/AppInput.vue`：根元素就是 input，保持默认 inheritAttrs，不需要手动绑定，属性和监听器自动落到输入框。
- vue3 练习版 `vue3-project-exercises/src/components/AppButton.vue`：阶段 8 的对应练习，`@todo VUE3-7.3.5` 标出关闭自动透传加手动绑定的组合。
- vue2 对照 `vue2-project/src/components/AppButton.vue`：`inheritAttrs: false` 后同时写 `v-bind='$attrs'` 与 `v-on='$listeners'`，才能把属性和事件都交给内部按钮。

## 自测

1. `inheritAttrs: false` 会让 `$attrs` 变空吗？
2. Vue 3 中 `v-bind='$attrs'` 能透传事件监听器吗？

<details>
<summary>参考答案</summary>

1. 不会。它只关闭自动落点，`$attrs` 内容不变。
2. 能。未声明的事件监听器就在 `$attrs` 里，Vue 2 才需要额外的 `$listeners`。

</details>
