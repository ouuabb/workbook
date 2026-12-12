## 概念

自定义事件是子组件向父组件汇报的通道。子组件只负责发出“发生了什么”，父组件决定接到之后改什么状态；它和 DOM 的 click 事件一样，是通知而不是调用。

Vue 3 推荐用 `defineEmits` 显式声明事件名和载荷。声明之后，父级写 `@change` 监听，子级用返回的 `emit` 函数触发。事件不会自动修改任何数据，父级不监听就什么也不会发生。

事件名在模板里建议用 kebab-case，脚本里用 camelCase，编译后能对应上。事件载荷可以是任意值，但发送方不要指望接收方一定处理。

## 最小示例

```vue
<script setup>
const props = defineProps({
  value: { type: Number, default: 0 },
})
const emit = defineEmits(['change'])

function increase() {
  emit('change', props.value + 1)
}
</script>

<template>
  <button type='button' @click='increase'>{{ props.value }}</button>
</template>
```

父级写 `<Stepper :value='count' @change='count = $event' />`，点一次加一。

## 边界与常见错误

- 事件名大小写不一致：子级 emit `changeValue`，父级监听 `@change-value` 在模板编译后通常能匹配，但写成 `@changevalue` 就收不到。
- 忘记在 `defineEmits` 中声明，监听器会被当成原生事件透传到根元素，或者开发环境出现警告。
- 以为 emit 会自动更新父级：它只是通知，父级没写处理函数时状态不变。
- 发送对象载荷后又在子级修改同一对象，父级收到的是引用，会在不知情时被改动。
- 在事件名里带 `on` 前缀或使用保留名，和原生事件混在一起时难以排查。

## 项目落点

- vue3 参考版 `vue3-project/src/components/KeyValueEditor.vue`：`commit` 里执行 `emit('update:modelValue', nextRows)`，把整份行数组交给父级，子级不直接改 `props.modelValue`。
- vue3 参考版 `vue3-project/src/components/AppButton.vue`：点击时 `emit('pressed', event)`，把原生事件原样传出，按钮本身不决定业务动作。
- vue3 练习版 `vue3-project-exercises/src/components/KeyValueEditor.vue`：阶段 8「组件通信」的对应练习，文件内以 `@impl VUE3-7.2.1` 标记自定义事件边界。
- vue2 对照 `vue2-project/src/components/AppButton.vue`：用 `$emit('pressed', event)` 发事件，父级写 `@pressed`；机制相同，只是 Vue 2 没有 `defineEmits` 编译宏。

## 自测

1. 子组件 emit 之后，父级状态会自动更新吗？
2. 为什么事件载荷是对象时要注意共享引用？

<details>
<summary>参考答案</summary>

1. 不会。emit 只是通知，必须由父级的监听函数显式更新状态。
2. 父子拿到的是同一个对象，任何一方后续修改都会影响另一方，容易产生隐式耦合。

</details>
