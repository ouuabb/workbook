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

## 自测

1. `beforeDestroy` 与 `destroyed` 的区别？
2. 为什么 `$off('toast:push')` 可能误删别人的监听？
3. `keep-alive` 缓存组件时销毁钩子会触发吗？
