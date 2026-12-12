## 概念

flush 决定回调在哪个时机执行。默认 `'pre'`：回调进入微任务队列，在组件重新渲染之前执行，同一轮里的多次修改合并成一次。`'post'` 排在渲染队列之后，等 DOM 已经更新完再执行。`'sync'` 则每次赋值立刻同步执行，绕开批处理。

`'pre'` 适合纯数据逻辑：算派生值、打日志、同步表单状态。要读 DOM 就必须用 `'post'`：滚动位置、元素高度、刚插入的节点。在 `'pre'` 里写 `el.scrollTop = 0` 或读 `scrollHeight`，拿到的是上一版 DOM。`'post'` 等价于在回调里手写 `nextTick`，但只写一次、每个触发入口都被覆盖，不用在每个按钮里各补一个 `await`。

`'sync'` 只适合需要立刻连锁反应的少数场景，它让连续赋值产生多次回调，破坏批处理。另外 `'post'` 回调里不要再改被监听的响应式状态，否则会再触发一轮更新，容易形成追加渲染的环。

## 最小示例

```vue
<script setup>
import { ref, watch } from 'vue'

const items = ref([])
const listEl = ref(null)
const tip = ref('')

watch(
  items,
  () => {
    // flush: 'post' —— 此刻新节点已经在 DOM 里
    tip.value = `渲染后高度 ${listEl.value?.scrollHeight ?? 0}px`
  },
  { flush: 'post' },
)
</script>

<template>
  <button @click="items.push(items.length + 1)">加一行</button>
  <ul ref="listEl" class="list">
    <li v-for="item in items" :key="item">{{ item }}</li>
  </ul>
  <p>{{ tip }}</p>
</template>
```

## 边界与常见错误

- 默认 `'pre'` 下读 `scrollHeight`/`offsetHeight`：读到旧值，高度差一行，滚动到底会差一截。
- 把 `flush: 'post'` 当成「延迟一个 tick」：它排在渲染队列之后，与 `nextTick` 同一阶段，不保证比其他 post watcher 更早或更晚。
- `'sync'` 里做重计算或发请求：每次中间赋值都执行，一次批量修改可能发多次请求。
- `'post'` 回调里写回被监听的 state：又触发一次渲染，形成额外循环。
- 在 `'post'` 里读 `v-if` 关掉的元素：ref 是 null，要先判空再操作。

## 项目落点

- 参考版 `starters/vue3-project/src/views/RequestDetailView.vue`：`watch(result, (next) => { if (!next) return; panelRef.value?.scrollToTop() }, { flush: 'post' })` —— `result` 是整体替换的响应对象，`'pre'` 时面板还是旧内容，`scrollToTop` 会滚旧高度的容器；`'post'` 保证新响应已渲染，滚动条归零。ResponsePanel 用 `defineExpose({ scrollToTop })` 暴露这个方法。
- 练习版 `starters/vue3-project-exercises/src/views/RequestDetailView.vue`：阶段 5（发送与响应）在响应面板上补这个监听。
- Vue2 对照 `starters/vue2-project/src/views/SettingsGeneralView.vue`：注释说明 Vue 2 的 watcher 默认进调度队列、在渲染前执行，要读更新后的 DOM 必须 `this.$nextTick(() => { ... })`；同文件 `syncDraft` 只读数据不碰 DOM。

## 自测

1. flush 的三个取值分别在什么时机执行？
2. 为什么读 `scrollHeight` 要用 `'post'`？
3. `'post'` 回调里改被监听的状态会发生什么？

<details>
<summary>参考答案</summary>

1. `'pre'` 在组件渲染前、`'post'` 在本次渲染完成后、`'sync'` 每次赋值立即同步执行。
2. `'pre'` 阶段新节点还没进 DOM，读到的是旧高度；只有 `'post'`（或 `nextTick` 之后）才能读到布局完成后的值。
3. 再触发一轮更新，可能造成循环；需要写回时改用 `'pre'` 或把状态写成 `computed`。

</details>