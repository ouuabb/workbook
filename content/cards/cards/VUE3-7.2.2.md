## 概念

`defineEmits` 用来声明组件会发出哪些事件。最简单的写法是数组，只列名字；需要校验载荷时写成对象，每个键对应一个校验函数或 null。

校验函数在开发环境执行，返回 false 会打印警告，但事件照常发出。它适合发现拼写和类型问题，不能当成安全校验，生产构建不会运行。

类型声明写法是 `defineEmits<{ submit: [payload: Form] }>()`，只提供编辑器和构建期检查，没有运行时校验。数组、对象、类型三种写法不能混用。

声明还会影响属性透传：没有列进 emits 的监听器会进入 `$attrs`，跟随根元素变成原生监听。声明了 `click` 之后，父级的 `@click` 就只等组件自己 emit。

## 最小示例

```vue
<script setup>
const emit = defineEmits({
  submit: (payload) => typeof payload.email === 'string',
  cancel: null,
})

function submit() {
  emit('submit', { email: 'a@b.c' })
}
function cancel() {
  emit('cancel')
}
</script>

<template>
  <div>
    <button type='button' @click='submit'>提交</button>
    <button type='button' @click='cancel'>取消</button>
  </div>
</template>
```

`cancel` 没有载荷，校验函数写 null 即可。

## 边界与常见错误

- 校验函数忘记 `return`，默认返回 undefined，被当成 false 而持续警告。
- 以为校验会阻止事件：返回 false 只是开发期提示，父级监听器仍然会被调用。
- 声明成 `update:modelValue` 却 emit `update:modelvalue`，大小写不一致导致父级 v-model 失效。
- 同时写 `defineEmits(['x'])` 和类型参数，编译阶段直接报错。
- 校验函数里抛异常而不是返回 false，会让整个 emit 调用中断，父级监听器收不到。
- 在 `defineEmits` 中漏声明某个事件，开发环境会提示该事件未被声明，监听器还可能被透传。

## 项目落点

- vue3 参考版 `vue3-project/src/components/AppInput.vue`：用对象写法声明 `update:modelValue`（校验值为 string）和 `enter`，输入与回车分别 emit。
- vue3 参考版 `vue3-project/src/components/KeyValueEditor.vue`：`update:modelValue` 的校验函数检查参数是否为数组，提交时发整份行数据。
- vue3 练习版 `vue3-project-exercises/src/components/AppInput.vue`：阶段 4「请求编辑与表单」的对应练习，`@todo VUE3-7.2.2` 标出对象写法与运行时校验。
- vue2 对照 `vue2-project/src/components/AppButton.vue`：Vue 2 没有 `emits` 选项，直接 `this.$emit('pressed', event)`，父级用 `@pressed` 接收，也没有校验函数这一层。

## 自测

1. 对象写法的校验函数返回 false 会怎样？
2. 类型声明的 emits 有运行时校验吗？

<details>
<summary>参考答案</summary>

1. 开发环境打印警告，事件仍会发出，父级监听照常执行。
2. 没有。类型声明只参与编译期和编辑器提示，运行时不校验载荷。

</details>
