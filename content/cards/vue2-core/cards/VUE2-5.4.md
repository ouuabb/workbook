---
id: VUE2-5.4
title: beforeDestroy 与资源清理
series: 5
project_refs:
  - starters/vue2-project/src/components/ToastHost.vue
  - starters/vue2-project/src/mixins/toastMixin.js
coverage_level: exercised
verification: 练习版 ToastHost.vue:87 的 @todo；路由切换后确认定时器与事件总线监听已移除
---

# VUE2-5.4 beforeDestroy 与资源清理

## 概念

- `beforeDestroy` 在实例销毁前调用，此时 `this` 仍可用；适合清理定时器、事件监听、事件总线订阅、第三方实例。
- `destroyed` 在销毁后调用，子组件也已销毁；不要再访问 DOM 或触发父组件事件。
- 组件内的 `$watch`、模板事件监听会随实例自动解除；`window`/`document`/`EventBus` 的监听不会。
- 清理函数最好与创建逻辑成对出现（created 里注册，beforeDestroy 里注销），避免遗漏。

## 最小示例

```js
export default {
  name: 'NotificationList',
  data() {
    return { toasts: [], timer: null }
  },
  created() {
    this.timer = window.setInterval(this.expire, 1000)
    this.$bus.$on('toast:push', this.push)
    window.addEventListener('keydown', this.onKeydown)
  },
  beforeDestroy() {
    window.clearInterval(this.timer)
    this.timer = null
    this.$bus.$off('toast:push', this.push)
    window.removeEventListener('keydown', this.onKeydown)
  },
  methods: {
    expire() {
      this.toasts = this.toasts.filter(item => item.expiresAt > Date.now())
    },
    push(toast) {
      this.toasts.push({ ...toast, expiresAt: Date.now() + 3000 })
    },
    onKeydown(event) {
      if (event.key === 'Escape') this.toasts = []
    }
  }
}
```

## 边界与常见错误

- `$off('event')` 不传 handler 会移除该事件的所有监听，可能误伤其他组件；清理时传同一个函数引用。
- 定时器 ID 存在 data 里会触发无意义渲染，可以用普通实例字段（`this.timer` 不放进 data）也可以。
- 路由组件被 `keep-alive` 缓存时不会触发 `beforeDestroy`，要用 `deactivated` 清理临时监听。
- 在 `beforeDestroy` 里 `$emit` 仍会执行，但父组件可能已销毁，监听者要做好判空。

## 项目落点

- `starters/vue2-project-exercises/src/components/ToastHost.vue:87` 的 5.1.4 练习：在 `beforeDestroy` 清理定时器与事件总线监听。
- `starters/vue2-project/src/mixins/toastMixin.js` 在 mixin 的 `beforeDestroy` 里统一 `$off`，供多个组件复用。

## 补充：errorCaptured、errorHandler 与清理边界（VUE2-15.14 并入）

- `errorCaptured(err, vm, info)`（2.5+）：组件选项，捕获**后代组件**在渲染、watch 回调、生命周期钩子、组件事件处理器中抛出的错误（不含自身及异步回调/事件总线/独立 Promise 中的错误）。返回 `false` 会阻止错误继续向上传播，并阻止其到达全局 `Vue.config.errorHandler`；返回其他值则继续传播。可在其中上报错误后返回 `false`，避免重复上报。
- 全局 `Vue.config.errorHandler = function (err, vm, info) { ... }`：兜底处理所有未捕获的组件错误，`info` 为 Vue 内部错误类型字符串（如 `"render"`、`"created hook"`、`"v-on handler"`），`vm` 是出错的组件实例。它不影响控制台输出，也不替代 `try/catch`；处理器自身再抛错会导致递归，要保持健壮。
- 传播顺序：后代 `errorCaptured` 由内向外（子→父），再到全局 `errorHandler`；Vue 2 没有 `app.config.errorHandler` 这种 Vue 3 写法，Vue 3 中 `errorCaptured` 仍存在但组件选项推荐改用 `onErrorCaptured`，Vue 2 项目用选项写法。
- 清理边界清单：`beforeDestroy` 中清理 `setInterval`/`setTimeout`、`window.addEventListener`/`document.addEventListener`、EventBus 的 `$on`（用 `$off` 或保存的 handler）、手动 `$watch` 的 unwatch、进行中的请求（取消或标记忽略）、WebSocket/轮询、第三方 DOM 库实例；`<keep-alive>` 缓存场景在 `deactivated` 做暂停、`activated` 恢复，不能只依赖 `beforeDestroy`。
- `beforeDestroy` 时实例仍可用（可以访问 data、$emit、$off），`destroyed` 后不要访问子组件或 DOM 依赖；`v-if` 销毁会触发，页面跳转/路由离开是否销毁取决于 `<keep-alive>`。`$destroy()` 不会自动移除 `$el`，也不会清理你注册的全局监听，不要以为调用了 `$destroy` 就万事大吉。
- 错误处理不能替代状态清理：`errorCaptured` 返回 `false` 只是阻止传播，组件可能已经渲染失败；涉及关键流程时仍要显式恢复 loading/错误状态，并在模板中用错误分支兜底。

官方链接：[Vue 2 API：errorCaptured](https://v2.cn.vuejs.org/v2/api/#errorCaptured)、[Vue 2 API：Vue.config.errorHandler](https://v2.cn.vuejs.org/v2/api/#errorHandler)、[Vue 2 指南：错误处理](https://v2.cn.vuejs.org/v2/guide/instance.html)。

## 自测

1. `beforeDestroy` 与 `destroyed` 的区别？
2. 为什么 `$off('toast:push')` 可能误删别人的监听？
3. `keep-alive` 缓存组件时销毁钩子会触发吗？
