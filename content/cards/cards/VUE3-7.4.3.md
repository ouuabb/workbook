## 概念

mitt 是一个很小的发布订阅库，不依赖 Vue。它返回一个 emitter：`on` 注册监听，`emit` 触发，`off` 移除。Vue 3 移除了实例上的 `$on` 和 `$emit`，跨组件广播通常就用它。

事件总线适合“发送方不关心谁接收”的场景，例如请求完成后通知仪表盘刷新统计。它不保存状态，也不保证顺序之外的语义，事件发出去时没有监听者就直接丢失。

总线实例通常放在模块里做单例，按业务域拆成多个而不是一个巨型 bus。注册监听后必须在卸载时 `off`，否则组件销毁后回调仍持有闭包，重复挂载还会叠加调用。

## 最小示例

```vue
<script setup>
import { onUnmounted } from 'vue'
import { bus } from '../bus'

function onSaved(payload) {
  console.log(payload.id)
}
bus.on('request:saved', onSaved)
onUnmounted(() => bus.off('request:saved', onSaved))
</script>

<template>
  <p>等待保存事件</p>
</template>
```

`bus.js` 里写 `import mitt from 'mitt'`，导出 `export const bus = mitt()`。

## 边界与常见错误

- 只 `on` 不 `off`：组件卸载后监听仍在，重新进入页面会收到重复事件。
- 用匿名函数注册，卸载时无法用同一个引用移除，等于没清理。
- `emit` 发生在 `on` 之前，事件直接丢失；总线没有回放机制。
- 把总线当状态库：后挂载的组件拿不到此前的事件，刷新后数据全没。
- mitt 一次只传一个载荷，`emit('x', a, b)` 的第二个参数会被忽略，多个字段要包成对象。
- 模块级单例在测试和 SSR 中跨请求共享，监听器容易串场。

## 项目落点

- vue3 参考版 `vue3-project/src/composables/useRequestRunner.js`：模块顶部 `const requestBus = mitt()`，请求成功时 `requestBus.emit('request:sent', record)`，把新记录广播给订阅方。
- vue3 参考版 `vue3-project/src/views/DashboardView.vue`：`onMounted` 里 `requestBus.on('request:sent', onRequestSent)`，`onUnmounted` 用同一个函数引用 `off`，是标准的注册与清理配对。
- vue3 练习版 `vue3-project-exercises/src/views/DashboardView.vue`：阶段 8 的对应练习，`@todo VUE3-7.4.3` 标出 mitt 订阅与退订。
- vue2 对照 `vue2-project/src/components/ToastHost.vue`：用 `new Vue()` 的空实例当总线，`$on('toast', this.pushToast)` 注册，`beforeDestroy` 里 `$off('toast', this.pushToast)` 清理。

## 自测

1. 组件卸载时不对 mitt 做 `off` 会怎样？
2. 为什么不能用事件总线替代状态管理？

<details>
<summary>参考答案</summary>

1. 回调继续留在总线里，重复挂载会叠加监听，造成重复执行和内存泄漏。
2. 总线不保存状态、不回放，后挂载的组件拿不到历史数据。

</details>
