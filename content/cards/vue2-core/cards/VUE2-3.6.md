---
id: VUE2-3.6
title: watch 的基本用法
series: 3
project_refs:
  - starters/vue2-project/src/views/RequestDetailView.vue
  - starters/vue2-project/src/mixins/requestRunner.js
coverage_level: exercised
verification: 练习版 RequestDetailView.vue:292 的 @todo；切换请求后观察 watch 重置发送状态
---

# VUE2-3.6 watch 的基本用法

## 概念

- `watch` 监听一个响应式来源，变化时执行回调 `handler(newValue, oldValue)`。
- 值可以是方法名、对象 `{ handler, deep, immediate }` 或方法名数组（多个handler）。
- 适合「数据变化后做副作用」：请求、写 localStorage、重置表单、打日志。
- 组件销毁时 Vue 自动解除模板中声明的 watcher；手动 `this.$watch` 返回的 unwatch 需要自己调用。

## 最小示例

```js
export default {
  name: 'RequestDetail',
  props: {
    requestId: { type: String, required: true }
  },
  data() {
    return { draftUrl: '', dirty: false, lastLoadedId: '' }
  },
  watch: {
    requestId: {
      handler(nextId, previousId) {
        this.lastLoadedId = nextId
        this.dirty = false
        this.$emit('request-changed', { nextId, previousId })
      },
      immediate: true
    },
    draftUrl() {
      this.dirty = true
    }
  },
  methods: {
    startPolling() {
      const unwatch = this.$watch('draftUrl', value => {
        if (!value) this.$emit('invalid-url')
      })
      this.$once('hook:beforeDestroy', unwatch)
    }
  }
}
```

## 边界与常见错误

- 不要在 watch 里再修改被监听的同一个值，容易形成循环；需要派生值用 computed。
- `immediate: true` 的回调在 `created` 之前执行（初始化 watcher 阶段），此时 DOM 还不存在。
- 监听数组/对象内部变化需要 `deep: true` 或监听具体字段路径，见 VUE2-3.8。
- 回调里 `this` 默认指向组件实例；写成箭头函数会丢失，除非用 `handler: function` 或外层保存。

## 项目落点

- `starters/vue2-project-exercises/src/views/RequestDetailView.vue:292` 的 4.1.1 练习：watch 路由参数 `requestId`，切换时重置表单并重新加载。
- `starters/vue2-project/src/mixins/requestRunner.js` 用 watch 监听 URL/方法变化，标记当前结果过期。

## 自测

1. watch 的值可以有哪些写法？
2. `immediate: true` 的回调在哪个生命周期之前执行？
3. 手动 `$watch` 的解除函数不调用会怎样？
