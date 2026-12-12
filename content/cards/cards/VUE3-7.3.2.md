## 概念

带参数的 `v-model:first='a'` 展开成 `:first='a'` 加 `@update:first='a = $event'`。不带参数时参数名是 `modelValue`，所以一个组件可以同时拥有多个互不干扰的双向绑定。

每个参数对应一对 prop 和事件：prop 名就是参数名，事件名是 `update:` 加参数名。子组件需要分别声明这些 prop，并在对应输入变化时 emit 对应事件。

参数名可以自定义，但不要和已有 prop 冲突。修饰符会按参数名收集成 `firstModifiers` 之类的 prop，需要时再声明。

多个 v-model 的价值在于把一组相关字段收进同一个子组件，父级仍保留每一项的写权。它比传一个对象 prop 再 emit 整个对象更细粒度，也不会因为合并更新而互相覆盖。

`v-model:first.trim` 会把 `firstModifiers = { trim: true }` 传给子组件，由子组件决定怎么用；没有声明对应 prop 时修饰符不会生效。

## 最小示例

```vue
<script setup>
defineProps({
  first: { type: String, default: '' },
  last: { type: String, default: '' },
})
const emit = defineEmits(['update:first', 'update:last'])

function updateFirst(event) {
  emit('update:first', event.target.value)
}
function updateLast(event) {
  emit('update:last', event.target.value)
}
</script>

<template>
  <div>
    <input :value='first' @input='updateFirst' />
    <input :value='last' @input='updateLast' />
  </div>
</template>
```

父级写 `<NameFields v-model:first='firstName' v-model:last='lastName' />`。

## 边界与常见错误

- 写两个不带参数的 `v-model`，两者都抢 `modelValue`，后一个覆盖前一个。
- 参数名和 emit 事件名不配对，例如 `v-model:first` 却 emit `update:firstName`。
- 同时写 `v-model` 和 `v-model:modelValue`，本质是同一个绑定，重复赋值且难以排查。
- 自定义参数名与组件已有 prop 重名，父级传值会被 v-model 覆盖。
- 使用修饰符却忘了声明 `xxxModifiers` prop，修饰符被忽略且没有提示。
- 以为 `.trim` 会自动生效：它只是把标记传给子组件，子组件不处理就不会发生裁剪。

## 项目落点

- vue3 参考版 `vue3-project/src/components/ResponsePanel.vue`：同时接收 `v-model:tab` 和 `v-model:wrap`，对应 `tab`、`wrap` 两个 prop 与 `update:tab`、`update:wrap` 两个事件。
- vue3 参考版 `vue3-project/src/views/RequestDetailView.vue`：右栏 `<ResponsePanel v-model:tab='tab' v-model:wrap='wrap' ref='panelRef'>` 一次绑定两个具名 v-model，是多个 v-model 的真实调用点。
- vue3 参考版 `vue3-project/src/components/KeyValueEditor.vue`：使用不带参数的默认 v-model，和 ResponsePanel 的具名 v-model 形成对照。
- vue3 练习版 `vue3-project-exercises/src/components/ResponsePanel.vue`：阶段 5「响应与错误」的对应练习，`@card VUE3-7.3.2` 标出多个 v-model。
- vue2 对照 `vue2-project/src/components/KeyValueEditor.vue`：Vue 2 用 `model` 选项定义一个默认 v-model，多绑定时靠 `.sync` 生成 `update:xxx`，写法不同但事件约定一致。

## 自测

1. `v-model:tab='x'` 展开成什么？
2. 一个组件能有几个 v-model？

<details>
<summary>参考答案</summary>

1. `:tab='x'` 加 `@update:tab='x = $event'`。
2. 可以有多个，每个带不同参数；不带参数的只能有一个。

</details>
