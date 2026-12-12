## 概念
依赖组件实例的 composable 必须在 setup 的同步执行阶段调用。Vue 调用 setup 时设置当前实例，`onMounted`、`onUnmounted`、`inject`、`provide` 都从这个实例取上下文；setup 返回后实例上下文就被清理。

`<script setup>` 的顶层代码就是 setup，所以 `const runner = useRequestRunner(...)` 写在顶层是对的。一旦放进 `onMounted`、事件回调、`setTimeout` 或 `await` 之后，`onUnmounted` 找不到实例，Vue 会警告，清理逻辑也不会注册。

不依赖实例的 composable 可以随便调用。只创建 `ref`、`computed` 的纯状态工厂不关心调用时机，但团队仍约定在 setup 顶层调用，避免读者误以为它绑定了实例。

时机错误往往不立即报错：`useRequestRunner` 在 `onMounted` 里调用，请求能发、`loading` 也能变，只有组件卸载时取消订阅与 `onUnmounted` 不生效，表现为切页后仍收到事件或内存增长。

## 最小示例
```vue
<script setup>
import { useRequestRunner } from '@/composables/useRequestRunner'

const { loading, send } = useRequestRunner()

async function submit() {
  await send({ method: 'GET', url: '/api/health' })
}
</script>

<template>
  <button type='button' :disabled='loading' @click='submit'>
    {{ loading ? '请求中' : '发送请求' }}
  </button>
</template>
```
不要把 `useRequestRunner()` 写进 `onMounted`，也不要在 `await` 之后才调用它。

## 边界与常见错误
- 在 `onMounted` 内调用 `useXxx`：其内部的 `onUnmounted` 没有活动实例，控制台警告且清理不注册。
- 在 `async setup` 的 `await` 之后调用：实例上下文已丢失，`inject` 取不到、生命周期不生效；把依赖实例的调用放在 `await` 之前。
- 在事件回调里调用：每次点击都新建一份状态并注册一组监听，切换页面后旧监听仍在。
- 条件分支里调用不同 composable：不同实例注册的清理数量不一致，排查时很难看出谁没执行；在顶层无条件调用，用参数控制行为。
- 在模块顶层调用 `useRequestRunner`：`onUnmounted` 无实例，且请求状态变成全局单例，多个页面串数据。

## 项目落点
- `vue3-project/src/composables/useRequestRunner.js`：94 行注释明确要求必须在组件 setup 同步执行阶段调用；269 行 `onUnmounted` 的清理依赖这个时机。
- `vue3-project/src/views/DashboardView.vue`：271 行在 `<script setup>` 顶层创建 runner，312 行在事件处理函数里只调用 `runner.send`，不重新调用 composable。
- `vue3-project/src/views/RequestDetailView.vue`：370 行同样在 setup 顶层把 `useRequestRunner` 与路由参数结合，卸载时由 hook 自己取消。
- 练习版第 5 阶段 `vue3-project-exercises/src/composables/useRequestRunner.js`：按 spec §7 标 `@card VUE3-9.1.2`，练习是把「在 onMounted 里调用」改到 setup 顶层，并观察卸载清理是否恢复。
- Vue2 对照：`vue2-project/src/mixins/toastMixin.js` 34 行，mixin 的 methods 由实例代理，任意时机调用都能拿到 `this`；Vue 3 composable 没有 `this`，创建时机决定它绑定哪个实例。

## 自测
1. 为什么把 `useRequestRunner()` 放进 `onMounted` 后，请求仍能发出去？
2. 在 `async setup` 中，依赖 `inject` 的调用应该放在 `await` 前还是后？
3. 在点击事件里调用 composable 会带来什么后果？

<details>
<summary>参考答案</summary>

1. `send` 本身不依赖实例上下文，所以请求能发；失效的是 `onUnmounted` 注册的清理与取消逻辑，卸载时不会执行。
2. 放在 `await` 之前。异步恢复执行时 setup 的实例上下文已经结束。
3. 每次点击新建一份状态、重复注册监听，旧实例不被清理，容易泄漏或串数据。

</details>