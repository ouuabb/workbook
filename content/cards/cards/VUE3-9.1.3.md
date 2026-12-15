## 概念
composable 一旦创建副作用，就由它自己负责清理：定时器、事件监听、`AbortController`、`watch` 的停止函数、事件总线订阅都算。调用方不应该知道 hook 内部注册了什么，所以清理代码应和创建代码放在同一个函数里。

组件内的副作用用 `onUnmounted`；`watch`/`watchEffect` 用它们返回的 stop 或 `onCleanup` 回调；只在组件内运行的作用域还可以用 `onScopeDispose`。如果希望非组件环境也能用，返回一个幂等的 `stop()`，内部同时注销监听并清空句柄。

清理要幂等：`clearTimeout` 对已触发的定时器无害，但计时器 Map、`AbortController` 的引用要同时删除或置空；否则重复调用会重复清理，或旧请求的回调在新请求之后才到达。

`useNotifications` 是共享队列：`dismiss` 先 `clearTimeout` 再从 Map 删除，`clear` 遍历所有 id；`useAsyncData` 的 `onUnmounted` 调用 `stop()`，同时取消进行中的请求，两者都把清理封装在 hook 内部。

## 最小示例
```vue
<script>
import { onUnmounted, ref } from 'vue'

export function useTicker(step = 1000) {
  const ticks = ref(0)
  const timer = setInterval(() => { ticks.value += 1 }, step)
  onUnmounted(() => clearInterval(timer))
  return { ticks }
}

export default {
  setup() {
    return useTicker()
  },
}
</script>

<template>
  <p>{{ ticks }}</p>
</template>
```
清理函数与 `setInterval` 写在同一个 composable 里，页面切换后计时器才会停止。

## 边界与常见错误
- 只 `clearTimeout` 不删除 Map 里的 id：记录越积越大，后续 `clear` 还会重复处理。
- 在组件里注册 `window.addEventListener`，却把 `removeEventListener` 写在页面自己的 `onUnmounted`：换一个页面复用这个 hook 就漏清理。
- 在异步回调里更新已卸载组件的状态：请求返回后仍写 `result.value`，轻则警告，重则泄漏；用 `AbortController` 或卸载标志。
- 清理函数不幂等：`stop()` 可能被用户点击与 `onUnmounted` 同时调用，第二次执行报错或误删新请求的 controller。
- 在非组件作用域使用 `onUnmounted`：永远不会执行，应改用 `effectScope`/`onScopeDispose` 或返回 stop。

## 项目落点
- `vue3-project/src/composables/useToast.js`：72 行 `push` 记录 timer，`dismiss` 中 `clearTimeout` 并 `timers.delete(id)`，`clear` 全量清理；120 行对比 mixin 的 `this.$once` 与 hook 的自清理。
- `vue3-project/src/composables/useRequestRunner.js`：269 行 `onUnmounted(() => { stop(); requestBus.emit('runner:disposed', ...) })`，内部 `stop` 取消环境 watch 与进行中请求。
- `vue3-project/src/components/AppShell.vue`：`onMounted` 启动时钟 `setInterval`，`onUnmounted` 清理，作为组件内副作用由组件清理的对照。
- 练习版第 9 阶段 `vue3-project-exercises/src/composables/useToast.js`：按 spec §7 标 `@card VUE3-9.1.3`，练习是给 `push` 补 timer 记录、给 `clear` 补全量清理。
- Vue2 对照：`vue2-project/src/mixins/toastMixin.js` 63 行，mixin 用 `beforeDestroy` 或 `this.$once('hook:beforeDestroy', ...)` 手动退订；Vue 3 用 `onUnmounted`，清理属于 composable 自身。

## 自测
1. composable 里注册的 window 监听应该由谁清理？
2. 为什么清理函数要保证幂等？
3. `useNotifications` 的 `dismiss` 为什么要同时清 timer 和删 Map 记录？

<details>
<summary>参考答案</summary>

1. 由 composable 自己在 `onUnmounted`/`onScopeDispose` 中清理，调用方不需要知道内部注册了什么。
2. 它可能被执行多次（手动 stop、组件卸载、热更新），不幂等会重复清理或破坏新状态。
3. 只清 timer 会留下无效 id，队列与 Map 不一致；只删记录会留下定时器，之后仍会触发 `dismiss`。

</details>