## 概念

源不同：`watch` 显式指定监听对象——ref、getter、reactive 对象或它们的数组；`watchEffect` 不写源，靠回调执行时读到的响应式数据自动收集。前者「我知道要盯谁」，后者「我碰过谁就盯谁」。

首次执行不同：`watchEffect` 注册即跑一次；`watch` 默认惰性，只有源变了才跑，要首次执行得写 `immediate: true`。参数也不同：`watch` 回调拿到 new 与 old，`watchEffect` 回调没有参数，只知道「又跑了一次」。

依赖集合会变：`watchEffect` 里的 `if` 分支如果这一轮没读到某个字段，该字段的依赖就被清掉了，下一轮它变化也不会重跑；`watch` 的源是固定的，不存在这个问题。所以需要稳定触发条件时用 `watch`，需要「一堆状态随便哪个变了都同步一次」时用 `watchEffect`。

性能上的直觉：`watchEffect` 每次重跑整个函数，依赖越深越贵；`watch` 只在源变化时跑，回调可以写得很窄。要防抖、要去重、要比较新旧值，选 `watch`。

## 最小示例

```vue
<script setup>
import { ref, watch, watchEffect } from 'vue'

const url = ref('')
const preview = ref('')
const log = ref('')

// watchEffect：注册即执行，只关心「现在是什么」
watchEffect(() => {
  preview.value = url.value ? `GET ${url.value}` : '还没有地址'
})

// watch：显式源，拿得到新旧值
watch(url, (next, prev) => {
  log.value = `从「${prev}」改为「${next}」`
})
</script>

<template>
  <input v-model="url" placeholder="URL" />
  <p>{{ preview }}</p>
  <p>{{ log }}</p>
</template>
```

## 边界与常见错误

- 用 `watchEffect` 替代 `watch` 做脏检查：拿不到旧值，也无法区分用户操作与程序性写入。
- 用 `watch` 同步主题却发现首屏没生效：忘了 `immediate: true`，`watch` 首次不会执行。
- `watchEffect` 的依赖写在 `if` 分支里：分支不执行时依赖被清掉，出现「有时响应有时不响应」。
- 直接监听 `reactive` 对象不加 `deep`：内部字段变化触发不了；同一段逻辑改用 `watchEffect` 读字段却能触发，行为不一致。
- 想在 `watchEffect` 里合并高频输入：它没有内置防抖，每次依赖变化都重跑，应自己加定时器或在 `watch` 里处理。

## 项目落点

- 参考版 `starters/vue3-project/src/composables/useRequestRunner.js`：`watchEffect((onCleanup) => { ... setTimeout(...) ... onCleanup(() => clearTimeout(handle)) })` 做预览去抖；`watch(() => environments.activeId, ...)` 精确监听环境切换。两处对照正好体现「自动收集」与「显式源」的分工。
- 参考版 `starters/vue3-project/src/views/SettingsGeneralView.vue`：展示值 `strategy` 用 computed，时间戳副作用用 `watchEffect` —— 值走 computed、副作用走 watchEffect 是惯用切分。
- 练习版 `starters/vue3-project-exercises/src/views/SettingsGeneralView.vue`：阶段 10（设置与数据）在本卡对应的位置区分两种写法。
- Vue2 对照 `starters/vue2-project/src/views/SettingsGeneralView.vue`：`this.$watch('currentSettings', this.syncDraft, { deep: true, immediate: true })` —— Vue 2 只有 watch 一种形态，`immediate` 和 `deep` 都得手动声明，`watchEffect` 那种自动收集能力不存在。

## 自测

1. 两者在「首次执行」上的差别？
2. 什么时候必须用 `watch` 而不能用 `watchEffect`？
3. 为什么 `watchEffect` 里的条件分支会导致依赖丢失？

<details>
<summary>参考答案</summary>

1. `watchEffect` 注册即执行一次；`watch` 默认惰性，要 `immediate: true` 才首次执行。
2. 需要旧值对比、需要精确的源、需要防抖合并、需要在程序性写入时避开触发时。
3. 依赖是每轮执行时重新收集的，没走到的分支不会读取对应字段，旧依赖被清理，之后该字段变化不再触发。

</details>