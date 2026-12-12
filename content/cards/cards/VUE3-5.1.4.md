## 概念

`onUnmounted` 在组件实例卸载完成、DOM 已经移除之后执行，每个实例一次。被 `KeepAlive` 缓存的组件只会触发 `onDeactivated`，不会触发 `onUnmounted`——需要区分「离开视野」和「真正销毁」。

要清的三类资源：定时器（`setInterval`/`setTimeout`）、外部订阅（事件总线、`window`/`document` 监听、WebSocket、store 订阅）、进行中的网络请求（`AbortController`）。这些都不在 Vue 的响应式作用域里，框架不会替你收尾。

卸载顺序是父 `onBeforeUnmount` → 子 `onBeforeUnmount` → 子 `unmounted` → 父 `unmounted`，所以父组件的清理晚于子组件。子组件自己持有的资源由子组件清，父组件不要越权去关子组件的定时器。

卸载后再改状态不会立刻报错，但视图不再更新，开发环境常出现「更新已卸载组件状态」的告警——异步回调尤其容易踩到，所以请求要 abort、回调要判存活。`watch` 在组件作用域内创建的已自动停止，这里只管手动资源。

## 最小示例

```vue
<script setup>
import { onMounted, onUnmounted, ref } from 'vue'

const seconds = ref(0)
const width = ref(window.innerWidth)
let timer = null

function onResize() { width.value = window.innerWidth }

onMounted(() => {
  timer = setInterval(() => { seconds.value++ }, 1000)
  window.addEventListener('resize', onResize)
})

onUnmounted(() => {
  clearInterval(timer)
  timer = null
  window.removeEventListener('resize', onResize)
})
</script>

<template><p>{{ seconds }} 秒，窗口宽度 {{ width }}px</p></template>
```

## 边界与常见错误

- `addEventListener` 传匿名箭头函数：`removeEventListener` 拿不到同一引用，监听永远无法移除。
- 事件总线订阅用匿名回调：`off` 时无法精确移除，重进页面后同一条消息触发两次。
- 只在 `onUnmounted` 里清定时器，组件却被 `KeepAlive` 缓存：钩子不执行，定时器一直在跑，应改用 `onDeactivated`。
- 请求没有 abort：卸载后响应才回来，回调里改状态触发「更新已卸载组件」告警。
- 清理函数里抛异常：后续清理不再执行，定时器、监听、请求只清掉一个。

## 项目落点

- 参考版 `starters/vue3-project/src/composables/useRequestRunner.js`：`onUnmounted(() => { stop(); requestBus.emit('runner:disposed', { reason: 'unmounted' }) })` —— 停 watcher、断请求、发消息一次做完，避免卸载后还有链式副作用。
- 参考版 `starters/vue3-project/src/components/AppShell.vue`：`onUnmounted` 里 `clearInterval(clockTimer)` 并置 null，对应 `onMounted` 启动的时钟。
- 练习版 `starters/vue3-project-exercises/src/composables/useRequestRunner.js`：阶段 9（生命周期与清理）补齐卸载清理与事件通知。
- Vue2 对照 `starters/vue2-project/src/components/ToastHost.vue`：`beforeDestroy()` 里 `toastBus.$off('toast', this.pushToast)` 并逐个 `clearTimeout` 存下的定时器；`starters/vue2-project/src/mixins/requestRunner.js` 的 `beforeDestroy()` 调 `cancelRequest()`。

## 自测

1. `onUnmounted` 执行时组件处于什么状态？
2. 为什么 `addEventListener` 与 `removeEventListener` 必须传同一个函数引用？
3. 被 `KeepAlive` 缓存的组件卸载时会走哪个钩子？

<details>
<summary>参考答案</summary>

1. 实例已卸载、DOM 已移除；此后改状态不会反映到界面。
2. 浏览器按函数引用匹配监听器，不同引用被视为两个监听器，旧的移不掉。
3. 通常不会卸载，只触发 `onDeactivated`；除非从 `include` 中排除或缓存被销毁。

</details>