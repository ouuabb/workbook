## 概念

`watchEffect(fn)` 接收一个函数，注册时立刻执行一次，并在执行过程中自动收集它读到的每个响应式数据作为依赖；任何一个依赖变化，整个函数重新执行。你不需要声明监听源，也不需要回调参数。

它适合「副作用跟着一组状态走」的场景：把主题同步到 `<html>` 的 data 属性、把草稿写进 localStorage、把当前筛选条件写进地址栏。这些逻辑只关心「现在是什么」，不关心「从什么变成什么」。

立即执行这一点很关键：它在 `setup` 阶段就跑，此时模板还没挂载，模板 ref 仍是 null，也读不到父组件传下来的后置数据。需要读 DOM 或要拿到旧值，应该交给 `watch`。

和 `computed` 的分工：computed 返回一个值、必须纯、有缓存；watchEffect 不返回值、不做缓存、专门做副作用。别在 computed 里发请求或写 DOM，那是 watchEffect 的工作。

## 最小示例

```vue
<script setup>
import { ref, watchEffect } from 'vue'

const keyword = ref('')
const hits = ref(0)
const status = ref('空闲')

watchEffect(() => {
  // 读到 keyword 与 hits，两者都成为依赖
  status.value = keyword.value
    ? `搜索「${keyword.value}」，命中 ${hits.value}`
    : `空闲，命中 ${hits.value}`
})
</script>

<template>
  <input v-model="keyword" placeholder="关键字" />
  <button @click="hits++">+1</button>
  <p>{{ status }}</p>
</template>
```

## 边界与常见错误

- 在 watchEffect 里读写同一个 ref：读建立依赖、写触发重跑，瞬间形成无限循环。
- 期待回调拿到 old/new：它没有参数，要比较新旧值只能用 `watch` 或自己存快照。
- 在 watchEffect 里读模板 ref 或 `$el`：注册即执行，早于挂载，读到 null，应改用 `onMounted`。
- 在 `await` 之后再读响应式数据：只有同步执行段的读取会被收集为依赖，`await` 之后的访问不再追踪。
- 依赖了「大对象里的一层」：读多深依赖多深，每次重跑都要重新走一遍，深遍历大数组会明显变慢。

## 项目落点

- 参考版 `starters/vue3-project/src/stores/settings.js`：`watchEffect(() => { root.dataset.theme = ...; root.dataset.density = ... })` —— 主题、密度一改就同步到 document，用 `watch` 得写两份源并补 `immediate: true`。
- 参考版 `starters/vue3-project/src/views/SettingsGeneralView.vue`：`watchEffect(() => { void settings.timeoutMs; void settings.historyLimit; void settings.theme; lastChangeAt.value = ... })`，只做时间戳副作用，展示值交给上面的 `strategy` computed。
- 练习版 `starters/vue3-project-exercises/src/views/SettingsGeneralView.vue`：阶段 10（设置与数据）在本卡对应的位置补主题同步副作用。
- Vue2 对照 `starters/vue2-project/src/mixins/requestRunner.js`：Vue 2 没有自动依赖收集，等价能力是 `this.$watch('a.b', handler)` 或把依赖声明进 computed；发送是用户动作，不该自动重跑。

## 自测

1. watchEffect 的依赖是怎么来的？
2. 为什么它不能替代 watch 处理「旧值对比」？
3. 在 watchEffect 里同步写入它读过的 ref 会怎样？

<details>
<summary>参考答案</summary>

1. 回调执行时读到的响应式数据被自动收集为依赖，不需要显式声明源。
2. 回调没有 new/old 参数；它只知道「又跑了一次」，不知道前后值。
3. 自己触发自己，形成无限循环；需要写回就不要读它，或改用 watch。

</details>