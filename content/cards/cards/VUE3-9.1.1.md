## 概念
组合式函数（composable）是以 `use` 开头的普通函数，内部组合 `ref`、`computed`、`watch` 和生命周期钩子，返回状态与操作。它不产生 DOM，不是组件，也没有模板；`useRequestRunner` 返回 `loading`、`error`、`result` 和 `send`、`cancel`，页面只负责把它接到界面上。

与普通工具函数的边界看是否依赖响应式系统或组件实例。纯输入输出的格式化、拼接仍写成普通函数；一旦要创建响应式状态、注册生命周期、读取 `inject` 或路由上下文，就写成 composable，才能跟随组件创建与销毁。

composable 可组合：一个组合式函数内部可以调用另一个。`useToast` 被 `ToastHost` 和多个页面同时调用，共享同一份队列；`useRequestRunner` 内部持有请求状态，同时用 `requestBus` 广播事件。共享还是隔离，取决于状态建在模块顶层还是函数体内。

命名与参数约定：`useXxx` 让 lint 与读者一眼识别；参数用对象便于扩展，返回值用对象便于按需解构。函数体应当只做组合，把具体业务细节交给调用方传入的选项。

## 最小示例
```vue
<script setup>
import { computed, ref } from 'vue'

function useCounter(step = 1) {
  const count = ref(0)
  const double = computed(() => count.value * 2)
  function inc() {
    count.value += step
  }
  return { count, double, inc }
}

const { count, double, inc } = useCounter(2)
</script>

<template>
  <button type='button' @click='inc'>{{ count }} / {{ double }}</button>
</template>
```
实际项目把 `useCounter` 放到 `src/composables/useCounter.js` 并 `export`，组件里只留 import 与调用。

## 边界与常见错误
- 把 composable 当普通函数在事件回调里调用：每次都新建一份 `ref` 与监听，状态不共享，还会重复注册副作用。
- 返回 `reactive` 对象后直接解构：`const { count } = useXxx()` 会丢掉响应式；应返回 `toRefs` 或直接读对象属性。
- 在 composable 顶层写 `document.querySelector`：setup 阶段 DOM 还不存在，应放进 `onMounted`。
- 内部硬编码 `import` 全局 store 或路由：调用方无法替换依赖，测试与复用都困难；把依赖作为参数传入。
- 把有状态逻辑塞进普通工具函数并在模块顶层执行：得到的是全局单例，多个页面会互相污染。

## 项目落点
- `vue3-project/src/composables/useRequestRunner.js`：`export function useRequestRunner(options = {})` 把 `loading`、`error`、`result`、`urlPreview`、`staleReason` 与 `send`、`cancel`、`reset`、`stop` 一起返回，页面不再各自维护请求状态。
- `vue3-project/src/composables/useToast.js`：`state` 建在模块顶层，所以每次 `useToast()` 拿到同一队列；`push`、`dismiss`、`clear` 是操作，`items` 通过 `toRefs` 暴露。
- `vue3-project/src/views/DashboardView.vue`：271 行 `const runner = useRequestRunner({...})`，把 `runner.send` 接到表单提交。
- 练习版第 5 阶段 `vue3-project-exercises/src/composables/useRequestRunner.js`：按 spec §7 标 `@card VUE3-9.1.1`，练习是先写 `useRequestRunner` 的返回契约，再接页面。
- Vue2 对照：`vue2-project/src/mixins/toastMixin.js` 28 行用 `export const toastMixin` 把 `notify` 等方法混入组件，逻辑靠 `this` 访问实例；Vue 3 改成普通函数，依赖显式传入、返回值显式解构。

## 自测
1. 什么情况下应该写 composable 而不是普通工具函数？
2. 为什么 `const { count } = useCounter()` 可能失去响应式？
3. 模块顶层创建的状态与函数体内创建的状态有什么区别？

<details>
<summary>参考答案</summary>

1. 需要创建响应式状态、注册生命周期或读取组件上下文（inject、路由）时；纯计算不需要。
2. 如果返回的是 `reactive` 对象，解构取到的是普通值或普通引用，不再与源对象联动；用 `toRefs` 返回可解构的 ref。
3. 顶层状态是模块单例，所有调用方共享；函数体内状态每次调用新建，互不影响。

</details>