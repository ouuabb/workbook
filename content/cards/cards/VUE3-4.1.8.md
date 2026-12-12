## 概念

`watch` 返回一个停止函数。在 `setup`、`<script setup>` 顶层创建的 watcher 会绑定到当前组件实例：组件卸载时框架自动调用它，不用手动清理。只有「同步执行于组件初始化期间」创建才享有这个待遇。

需要提前停止时调用 `stop()`。停止是不可逆的：watcher 被移出依赖列表，之后源再怎么变都不会触发回调，想恢复只能重新 `watch` 一次。最常见的用法是「先停、再程序性写入、最后重建」——保存草稿时把 store 的数据灌回表单，如果不先停掉脏检查 watcher，这次写入会把 `dirty` 又点亮成「有未保存修改」。

在异步回调、`setTimeout`、事件处理器里创建的 watcher 不属于组件作用域，卸载时不会被自动停止，必须自己保存返回的 stop 并在 `onUnmounted` 里调用。`watchEffect` 同样返回停止函数；把一组 watcher 放进 `effectScope`，一次 `scope.stop()` 可以全部停掉。

## 最小示例

```vue
<script setup>
import { onUnmounted, ref, watch } from 'vue'

const count = ref(0)
const stopCountWatch = watch(count, (next) => {
  console.log('count 变为', next)
})

function stopIt() {
  stopCountWatch()
  count.value = 100 // 停止后赋值，回调不再执行
}

onUnmounted(stopCountWatch)
</script>

<template>
  <button @click="count++">{{ count }}</button>
  <button @click="stopIt">停止监听</button>
</template>
```

## 边界与常见错误

- 在 `setTimeout` 或 Promise 回调里创建 watcher：不在组件作用域内，卸载后仍在跑，属内存泄漏。
- 以为 `stop()` 是暂停、之后还能恢复：它直接移除 watcher，只能重新创建。
- 保存/还原时只停不重建：之后用户再改表单，`dirty` 永远不亮，看起来像功能坏了。
- 重建后忘记把新返回值赋给同一个变量：旧变量指向已停止的 watcher，新 watcher 成了无人管理的孤儿。
- 以为组件被 `KeepAlive` 缓存会停止 watcher：`deactivated` 时 watcher 仍存活，需要 `onDeactivated`/`onActivated` 自己处理。

## 项目落点

- 参考版 `starters/vue3-project/src/composables/useRequestRunner.js`：`const stopEnvironmentWatch = watch(() => environments.activeId, ...)`；`function stop() { stopEnvironmentWatch(); cancel() }`；`onUnmounted(() => { stop(); requestBus.emit('runner:disposed', { reason: 'unmounted' }) })` —— 卸载时同时停 watcher、断请求、发事件，避免更新已卸载组件的状态。
- 参考版 `starters/vue3-project/src/views/RequestDetailView.vue`：`stopDirtyWatch` 配合 `save()`/`revert()` 使用「先停 → 写回 → 重建」模式，保证程序性写入不会误标脏。
- 练习版 `starters/vue3-project-exercises/src/composables/useRequestRunner.js`：阶段 9（生命周期与清理）补 `stop()` 与 `onUnmounted` 清理。
- Vue2 对照 `starters/vue2-project/src/views/EnvironmentsView.vue`：`created()` 里 `this.stopIdsWatch = this.$watch(...)`，`beforeDestroy()` 里调用它并置 null；Vue 2 的 `$watch` 在组件销毁时也会自动停止，但事件监听和定时器不会。

## 自测

1. 在 `setup` 顶层创建的 watcher 什么时候被自动停止？
2. `stop()` 之后还能重新启用同一个 watcher 吗？
3. 保存草稿时为什么要先停掉脏检查 watcher？

<details>
<summary>参考答案</summary>

1. 组件卸载时；它被登记在组件的作用域里，由框架统一清理。
2. 不能。停止是移除 watcher，只能重新调用 `watch` 创建新的。
3. 因为写回 store 数据会触发 watcher，把这次程序性写入误标成用户修改；先停、写完再重建才能保持 `dirty` 准确。

</details>