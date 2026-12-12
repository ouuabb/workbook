## 概念

`watchEffect` 的回调收到一个参数 `onCleanup`，用来注册「下一轮执行之前」「watcher 被停止时」要执行的清理：取消定时器、abort 请求、解绑事件监听。依赖变化导致重跑时，Vue 先调用上一轮注册的清理函数，再执行新一轮。

这让副作用天然成对：`setTimeout` 配 `clearTimeout`，`fetch` 配 `AbortController`，`addEventListener` 配 `removeEventListener`。没有它，快速连续触发的副作用会互相覆盖——比如输入关键字时前一次搜索晚到，把新结果盖掉。

注册必须发生在回调的同步执行段。依赖收集只覆盖同步部分，`await` 之后再调用 `onCleanup` 已经被移出当前 effect 的执行栈，不会被登记。

清理函数每轮都会执行，不是只在卸载时执行一次：别把「只该做一次」的收尾工作放进去。另外清理里不要写响应式状态，否则一次重跑会触发另一次更新。

## 最小示例

```vue
<script setup>
import { onUnmounted, ref, watchEffect } from 'vue'

const keyword = ref('')
const result = ref('')

const stopSearch = watchEffect((onCleanup) => {
  if (!keyword.value) return
  const timer = setTimeout(() => {
    result.value = `搜索「${keyword.value}」`
  }, 300)
  // 下一次输入前先取消上一轮定时器
  onCleanup(() => clearTimeout(timer))
})

onUnmounted(stopSearch)
</script>

<template>
  <input v-model="keyword" placeholder="输入关键字" />
  <p>{{ result }}</p>
</template>
```

## 边界与常见错误

- 清理写在回调末尾但中间有 `return`：早退路径根本没注册清理，定时器泄漏。
- 在 `await` 之后才调用 `onCleanup`：已不在同步执行段，注册无效且开发环境会告警。
- 把 `onCleanup` 当成「卸载时执行一次」：它每轮重跑前都执行，多次收尾逻辑会被重复触发。
- 用 watchEffect 发请求却不清理会话：竞态下旧响应覆盖新响应，界面显示过期数据。
- 在清理里修改响应式数据：清理发生在重跑前，这一写又会排一轮更新，容易抖动。

## 项目落点

- 参考版 `starters/vue3-project/src/composables/useRequestRunner.js`：`watchEffect((onCleanup) => { const handle = setTimeout(...); onCleanup(() => clearTimeout(handle)) })` —— 预览地址随草稿防抖重算，清理只取消上一轮定时器、不改响应式状态，避免自己触发自己。
- 参考版 `starters/vue3-project/src/composables/useRequestRunner.js` 的 `cancel()`：用 `AbortController` 中止进行中的请求，配合详情页「取消」按钮，是请求侧的清理对偶。
- 练习版 `starters/vue3-project-exercises/src/composables/useRequestRunner.js`：阶段 5（发送与响应）在预览与发送两处补上成对的清理。
- Vue2 对照 `starters/vue2-project/src/mixins/requestRunner.js`：Vue 2 没有 `onCleanup`，只能在 `finally` 里 `clearTimeout(this.activeTimer)`、在 `beforeDestroy` 里 `this.controller.abort()`，靠人工保证成对。

## 自测

1. `onCleanup` 注册的函数在哪些时机执行？
2. 为什么清理必须在回调的同步段注册？
3. 请求竞态问题如何用清理解决？

<details>
<summary>参考答案</summary>

1. 依赖变化导致下一轮执行之前，以及 watcher 被停止（含组件卸载）时。
2. 依赖收集与 effect 上下文只覆盖同步执行段，异步回调里注册不会被关联到这次 effect。
3. 每次发起新请求前 abort 上一轮未完成的请求（或在清理里标记过期），只让最后一次的结果落地。

</details>