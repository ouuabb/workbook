## 概念

组件上的 `v-model` 不是魔法，它展开成一个 prop 加一个事件：`:modelValue` 负责向下传值，`@update:modelValue` 负责向上通知。父级写 `v-model='name'`，等价于 `:model-value='name'` 加 `@update:model-value='name = $event'`。

子组件要做的就是声明 `modelValue` prop，在值变化时 emit `update:modelValue`。它不拥有这份状态，只负责渲染和报告输入。

原生输入框的 `v-model` 编译结果不同，它绑定 value 并监听 input；组件上的 v-model 则完全依赖上面这对约定。Vue 3.4 起可以用 `defineModel` 宏简化声明，但理解展开式仍然是排查问题的前提。

运行时，emit 会把事件名转成 `onUpdate:modelValue` 去父级找监听器；模板写 `@update:model-value` 也会编译成同一个键。名字对不上时，值就断在这一步。组件库只要遵守这对命名，就能被 v-model 直接使用，不需要额外适配层。

## 最小示例

```vue
<script setup>
const props = defineProps({
  modelValue: { type: String, default: '' },
})
const emit = defineEmits(['update:modelValue'])

function onInput(event) {
  emit('update:modelValue', event.target.value)
}
</script>

<template>
  <input :value='props.modelValue' @input='onInput' />
</template>
```

父级 `<AppInput v-model='name' />`，输入时 name 自动更新。

## 边界与常见错误

- prop 名写成 `value` 而不是 `modelValue`，父级 v-model 传不进来，输入框永远为空。
- 只声明 prop 不 emit，输入的值会被下一次渲染覆盖，看起来像“打不进去字”。
- 在子组件里直接改 `props.modelValue`，开发环境警告且父级状态不变。
- 数值输入忘了 `.number` 修饰符，父级拿到的是字符串。
- 同一个组件写两个不带参数的 v-model，后一个会覆盖前一个的 prop 约定。
- 父级手写 `:model-value` 加 `@update:model-value` 与 v-model 等价，两者混用不会报错，但同一次输入可能被赋值两遍，排查时先检查父级模板。

## 项目落点

- vue3 参考版 `vue3-project/src/components/AppInput.vue`：声明 `modelValue`（String 或 Number），`handleInput` 里 emit `update:modelValue`，模板用 `:value` 加 `@input`，是展开式的直接实现。
- vue3 参考版 `vue3-project/src/components/KeyValueEditor.vue`：父级写 `v-model`，子级 emit 整份数组，输入过程中不直接改 prop。
- vue3 练习版 `vue3-project-exercises/src/components/KeyValueEditor.vue`：阶段 4「请求编辑与表单」的对应练习，`@todo VUE3-7.3.1` 标出 v-model 展开。
- vue2 对照 `vue2-project/src/components/AppInput.vue`：用 `model: { prop: 'value', event: 'input' }` 改写默认约定，模板仍写 `v-model`，本质仍是 prop 加事件。

## 自测

1. 组件上的 `v-model='x'` 展开成什么？
2. 子组件不 emit `update:modelValue` 会怎样？

<details>
<summary>参考答案</summary>

1. `:model-value='x'` 加 `@update:model-value='x = $event'`。
2. 父级值不变，子组件下一次渲染又回到旧值，表现为输入无效。

</details>
