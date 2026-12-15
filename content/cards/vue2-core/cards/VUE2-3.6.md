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

## 补充：watch 选项、handler 与注册形态（VUE2-15.1 并入）

- 组件选项 `watch: { key: handler }` 中，`key` 是**表达式字符串**（如 `'form.name'`、`'list.length'`），`handler` 可以是函数、方法名字符串，或数组 `[fn1, fn2]`（按顺序执行，也可混用 `{ handler, deep, immediate }` 配置对象）：
  ```js
  watch: {
    'form.name': 'onNameChange',                 // 方法名
    requestId: [
      'onIdChange',                              // 方法名
      { handler(nv, ov) { /* ... */ }, immediate: true } // 配置对象
    ],
    currentSettings: { handler: 'syncDraft', deep: true, immediate: true }
  }
  ```
- 回调签名 `handler(newVal, oldVal)`；回调中的 `this` 自动绑定到组件实例。**不要用箭头函数**定义 handler，否则 `this` 指向外层词法作用域，拿不到 `this.$set`、`this.fetch` 等。
- `watch` 在实例初始化阶段注册（`initState`），早于 `created` 之后的用户逻辑；设置了 `immediate: true` 时，回调在初始化阶段立即执行一次，此时 `oldVal` 为 `undefined`（见 VUE2-3.9）。
- `watch` 与 computed 的区别：computed 产出值、有缓存、适合纯派生；watch 不产出值，适合“数据变化后触发的副作用”（请求、写入 storage、重置草稿、校验）。能用 computed 表达的派生值不要用 watch 再赋一次值。
- `watch` 键不要监听 `undefined` 不存在的路径（如 `'a.b'` 而 `a` 为 `null`）会报错；深层路径要确保父级存在，或在 `mounted` 后再注册 `$watch`。
- `watch` 回调在变更后的异步刷新队列里触发（默认 `sync: false`），同一 tick 内多次修改只触发一次，拿到的是最终新值；内部 `sync` 选项不是公开 API，不要在业务中依赖同步回调。

官方链接：[Vue 2 指南：侦听器](https://v2.cn.vuejs.org/v2/guide/computed.html#%E4%BE%A6%E5%90%AC%E5%99%A8)、[Vue 2 API：watch](https://v2.cn.vuejs.org/v2/api/#watch)。

## 自测

1. watch 的值可以有哪些写法？
2. `immediate: true` 的回调在哪个生命周期之前执行？
3. 手动 `$watch` 的解除函数不调用会怎样？
