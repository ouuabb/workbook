## 概念
作用域插槽让子组件把内部数据带出去：子组件在出口上绑定属性 `<slot name='meta' :duration='duration' />`，父组件用 `#meta='{ duration }'` 接收。插槽内容的编译作用域仍是父组件，但数据由子组件提供。

它解决子组件知道数据、父组件决定长什么样的问题。ResponsePanel 知道状态码、耗时、响应体大小，只有父级知道该不该显示、用什么措辞；作用域插槽把两者接起来，而不必把展示逻辑塞进子组件。

作用域插槽可以是默认插槽，也可以具名；一个插槽能传任意多个 prop，父级按需解构，没解构的字段忽略即可。父级也可以只写 `#meta='props'`，再用 `props.duration` 访问。

插槽 prop 不是响应式对象的投影，但子组件每次重渲染都会重新调用插槽函数并传入新值，所以父级模板里的 `duration` 会跟着状态更新。

## 最小示例
```vue
<!-- src/components/ResultMeta.vue -->
<template>
  <div class='meta'>
    <slot name='meta' :count='items.length' :loading='loading'>
      <span>{{ loading ? '加载中' : items.length + ' 条' }}</span>
    </slot>
  </div>
</template>
<script setup>
import { ref } from 'vue'
const items = ref([])
const loading = ref(false)
</script>
```
父组件：`<ResultMeta><template #meta='{ count, loading }'>{{ loading ? '…' : count + ' 条' }}</template></ResultMeta>`。

## 边界与常见错误
- 解构名字写错：`#meta='{ duraton }'` 得到 undefined，不报错；先用 `#meta='props'` 输出确认字段名。
- 子组件没在 `<slot>` 上绑定就解构：父级拿到 undefined；作用域插槽只暴露显式绑定的 prop。
- 以为父级能读子组件全部状态：`items`、`loading` 没绑定就完全不可见，这是刻意的作用域隔离。
- 父级 `v-for` 的 item 与 slot prop 同名，解构后被覆盖，排查困难；重命名后再用。
- 在 `<template #meta>` 上加 `v-if` 控制显示，子组件仍认为插槽存在；判断是否存在应放到 8.1.4 的 `$slots`。

## 项目落点
- `vue3-project/src/components/ResponsePanel.vue`：24 行 `<slot name='meta' :result='result' :duration='duration' :size='size' :loading='loading' />`，把响应摘要交给父级排版。
- `vue3-project/src/views/RequestDetailView.vue`：593 行 `<template #meta>` 在右栏放复制 cURL 与历史链接，父级可选择只解构需要的字段。
- 练习版第 8 阶段 `vue3-project-exercises/src/components/ResponsePanel.vue`：按 spec §7 在 TODO 处标 `@card VUE3-8.1.3`，练习是给 `#meta` 加 `{ size, duration }` 解构并格式化耗时。
- Vue2 对照：`vue2-project/src/views/RequestDetailView.vue` 52 行 `<template #title='{ fallback, desc }'>`；Vue 2.6 之前写 `slot-scope='props'`，Vue 2 的 `$scopedSlots` 在 Vue 3 中并入 `$slots`。

## 自测
1. 子组件只绑定了 `:count`，父级解构 `{ count, loading }` 时 `loading` 是什么？
2. 为什么作用域插槽的内容能访问父组件的数据，却拿不到子组件的 `items`？
3. 子组件内部状态变化后，父级作用域插槽里的文案会自动更新吗？

<details>
<summary>参考答案</summary>

1. 是 undefined。没有绑定的字段不会出现在 slot props 里，解构不会报错。
2. 插槽内容在父组件作用域编译，只能访问父级数据；子组件数据必须通过 `<slot>` 上的绑定显式暴露。
3. 会。子组件重渲染时重新调用插槽函数并传入最新的 prop 值。

</details>