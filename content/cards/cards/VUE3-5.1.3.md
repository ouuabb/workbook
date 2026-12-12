## 概念

`onUpdated` 在组件因响应式数据变化重新渲染、DOM 补丁打完之后执行。首次挂载不会触发它（那是 `onMounted` 的位置）；它也不区分「哪个字段变了」——只要本组件发生重渲染就会执行，包括父组件传下新 props 引起的更新。

用途是读「渲染后的最终状态」：滚动高度、新节点的尺寸、第三方编辑器与 DOM 的同步。在没有 `watch(..., { flush: 'post' })` 的老代码里，它常被用来替代 DOM 就绪回调。

必须写守卫：拿上一次的值比较，真的变了才处理。不写守卫的话，每次输入、每次 hover 引发的渲染都会重复执行 DOM 操作；如果在里面改响应式状态，还会再排一轮渲染，很容易形成无限循环。

与 `watch` 的分工：`watch` 只在指定源变化时跑，粒度可控；`onUpdated` 跟渲染走，粒度粗但不需要指定源。要「某数据变了之后读 DOM」，优先 `watch + flush: 'post'`；要「每次渲染后都对齐 DOM 状态」，用 `onUpdated` 并带守卫。

## 最小示例

```vue
<script setup>
import { onUpdated, ref } from 'vue'

const items = ref([])
const listEl = ref(null)
const lastHeight = ref(0)

onUpdated(() => {
  const height = listEl.value?.scrollHeight ?? 0
  if (height === lastHeight.value) return // 守卫：没有真实变化就跳过
  lastHeight.value = height
})
</script>

<template>
  <button @click="items.push(items.length + 1)">加一行</button>
  <ul ref="listEl"><li v-for="i in items" :key="i">{{ i }}</li></ul>
  <p>上次高度 {{ lastHeight }}</p>
</template>
```

## 边界与常见错误

- 无守卫地修改状态：本组件更新 → 回调改数据 → 再次更新，形成无限循环。
- 以为只有自己的数据变化才会触发：父组件传新 props、插槽内容变化都会让本组件重渲染。
- 把首次渲染的逻辑也塞进去：首次不触发，界面缺一帧，需要首屏处理就用 `onMounted`。
- 在 `onUpdated` 里 `emit` 给父组件：父更新又引起子更新，容易形成来回触发。
- 守卫变量声明在回调内部：每次都是新变量，比较永远成立/永远不成立，守卫失效。

## 项目落点

- 参考版 `starters/vue3-project/src/components/ResponsePanel.vue`：`onUpdated(() => { if (props.result === lastSeenResult) return; lastSeenResult = props.result; if (bodyEl.value) bodyEl.value.scrollTop = 0 })` —— 只有换成一份新响应时才滚回顶部，普通输入、悬停引起的渲染不打扰阅读位置。
- 参考版 `starters/vue3-project/src/views/RequestDetailView.vue`：同样的需求在父层用 `watch(result, ..., { flush: 'post' })` 实现，说明两条路径可以二选一。
- 练习版 `starters/vue3-project-exercises/src/components/ResponsePanel.vue`：阶段 9（生命周期与清理）补更新后的滚动守卫。
- Vue2 对照 `starters/vue2-project/src/components/ResponsePanel.vue`：`updated()` 里比较 `pre.clientHeight` 与 `this.lastBodyHeight`，只在高度真变时才写 data，避免更新循环。

## 自测

1. `onUpdated` 在什么时候执行？首次挂载会触发吗？
2. 为什么它必须带守卫？
3. 它与 `watch + flush: 'post'` 有何区别？

<details>
<summary>参考答案</summary>

1. 组件重渲染并完成 DOM 更新后执行；首次挂载不触发。
2. 每次重渲染都会跑，不守卫就会重复操作 DOM；在里面改状态还可能形成循环更新。
3. `watch` 只在指定源变化时触发，粒度精确；`onUpdated` 跟随任意重渲染，粗糙但不必指定源。

</details>