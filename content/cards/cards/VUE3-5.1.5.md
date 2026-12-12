## 概念

组合式 API 的生命周期钩子是从 `vue` 导入的函数，在 `setup` 的同步执行阶段注册。它们靠「当前活跃组件实例」决定归属，所以必须写在组件初始化过程中：丢进 `await` 之后、`setTimeout` 里再注册，就找不到实例了。

对应关系：`beforeCreate`/`created` → `setup()` 本身；`beforeMount` → `onBeforeMount`；`mounted` → `onMounted`；`beforeUpdate` → `onBeforeUpdate`；`updated` → `onUpdated`；`beforeDestroy` → `onBeforeUnmount`；`destroyed` → `onUnmounted`；`activated`/`deactivated` → `onActivated`/`onDeactivated`；`errorCaptured` → `onErrorCaptured`。

同一个钩子可以注册多次，按注册顺序依次执行；选项式里 `mounted` 只能写一个函数，要做到同样效果得写成数组。这一点在自定义 composable 里尤其有用：每个 composable 各注册自己的钩子，互不干扰。

`setup` 本身承担了初始化的职责：在这里声明响应式数据、注册 watch、发起不需要 DOM 的请求，等价于 `created`。只有需要真实 DOM 的动作才放到 `onMounted`。

## 最小示例

```vue
<script setup>
import { onBeforeUnmount, onMounted, ref } from 'vue'

const status = ref('初始化')

onMounted(() => {
  status.value = '已挂载'
  console.log('mounted：可以读 DOM 了')
})

onBeforeUnmount(() => {
  console.log('beforeUnmount：DOM 还在，适合保存草稿')
})
</script>

<template><p>{{ status }}</p></template>
```

## 边界与常见错误

- 在 `await` 之后才调用 `onMounted`：注册时已失去活跃实例，钩子不执行或直接警告。
- 在钩子回调里写 `this`：组合式 API 没有组件实例绑定，`this` 是 undefined，拿不到 data 与方法。
- 把数据初始化推迟到 `onMounted`：多一次渲染、首屏闪一下，应该放进 `setup`。
- 忘记从 `vue` 导入钩子：运行时 `onMounted is not a function`。
- 以为重复注册会覆盖：同一个钩子注册两次会执行两次，需要幂等思考。

## 项目落点

- 参考版 `starters/vue3-project/src/components/AppShell.vue`：`onMounted` 启动时钟、`onUnmounted` 清理，正好对应选项式的 `mounted`/`beforeDestroy`。
- 参考版 `starters/vue3-project/src/composables/useRequestRunner.js`：`onUnmounted` 注册在 composable 内部，证明钩子归属「调用它的组件」而不是文件。
- 练习版 `starters/vue3-project-exercises/src/components/AppShell.vue`：阶段 9（生命周期与清理）把选项式钩子改写为组合式钩子。
- Vue2 对照 `starters/vue2-project/src/App.vue`：`created()` 里记录应用启动时间，`mounted()` 里才操作 DOM，注释列出了 `beforeCreate` 到 `destroyed` 的八个钩子顺序。

## 自测

1. `created` 阶段在组合式 API 里对应什么位置？
2. 为什么钩子不能在 `await` 之后注册？
3. 同一个钩子注册两次，执行几次？

<details>
<summary>参考答案</summary>

1. 对应 `setup()` 的执行阶段——数据初始化、watch 注册都在这里完成。
2. 钩子通过当前活跃组件实例归属组件，异步之后实例上下文已丢失。
3. 两次，按注册顺序执行。

</details>