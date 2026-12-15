---
id: VUE2-3.10
title: watch 的新旧值、异步与批处理
series: 3
project_refs:
  - starters/vue2-project/src/views/SettingsGeneralView.vue
  - starters/vue2-project/src/mixins/requestRunner.js
coverage_level: exercised
verification: 练习版 SettingsGeneralView.vue:320 的 @todo；连续快速修改输入，观察回调合并
---

# VUE2-3.10 watch 的新旧值、异步与批处理

## 概念

- 同一轮事件循环里多次修改同一数据，watcher 回调默认只执行一次（Vue 2 的异步更新队列）。
- 回调在组件重新渲染之前执行（user watcher 先于 render watcher），所以读到的 DOM 仍是旧的，需要 DOM 用 `$nextTick`。
- deep 监听对象时新旧值是同一引用；要比较真实差异需自己保存快照或使用序列化值。
- 回调本身是同步调用的；如果在回调里 `await`，后续逻辑会推迟到微任务。

## 最小示例

```js
export default {
  name: 'TimeoutSetting',
  data() {
    return { timeout: 30000, preview: 30000 }
  },
  watch: {
    timeout: {
      handler(next, previous) {
        // 默认批处理：一轮里多次赋值只进来一次
        this.preview = next
        // 需要在 DOM 更新后读取，用 $nextTick
        this.$nextTick(() => {
          this.$emit('timeout-changed', { next, previous })
        })
      }
    }
  },
  methods: {
    applyPreset(value) {
      this.timeout = value
      this.timeout = value + 1000
      // 只触发一次 watch，next 为 value + 1000
    }
  }
}
```

## 边界与常见错误

- watch 不是「每次赋值都触发」：同步连续赋值会被合并，需要逐次记录请用 `$watch` 的 `sync: true`（Vue 2 专有，谨慎使用）。
- 在回调里 `await this.$nextTick()` 之后的代码已经是下一个微任务，不能假设仍在同一渲染周期。
- `oldValue` 在 deep 对象监听中不可靠（同一引用），不要用它做「哪个字段变了」的判断。
- 回调里抛错会被 Vue 的全局错误处理捕获，不会中断其他 watcher，但会留下未处理状态。

## 项目落点

- `starters/vue2-project-exercises/src/views/SettingsGeneralView.vue:320` 的 4.1.3 练习：watch 超时输入，在新旧值不同且合法时才提交。
- `starters/vue2-project/src/mixins/requestRunner.js` 在 watch 回调里取消上一次请求，避免竞态。

## 补充：新旧值、异步批处理与 watch 清理（VUE2-15.1 并入）

- `newVal` 是本次刷新队列求值时的当前值，`oldVal` 是上一次回调触发时保存的值。同一事件循环内多次修改同一数据，只会在 nextTick 前触发一次 watch，回调拿到的是最后一次的新值；旧值仍是上次回调冻结下来的旧值，不是“每次赋值的中间值”。
- 需要拿到每次赋值的中间变化时，Vue 2 没有公开的 `sync` 选项可用（内部选项不是稳定 API），应改为监听一个“事件/版本号”字段，或在赋值处直接处理；不要依赖 watch 回调的同步性。异步回调（`setTimeout`、Promise）内多次改数据也只合并一次刷新。
- 监听对象/数组时 `newVal === oldVal`，watch 不会因为“重新赋值同一个对象引用”触发（除非赋值的是新对象）；内部变化触发时新旧值仍是同一引用，需要快照对比。监听基础类型则新旧值是各自的值。
- 在 watch 回调里再次修改被监听的值可能形成循环；带异步请求的回调要防止竞态（后发先至），用请求序号或取消令牌丢弃过期结果，并在 `beforeDestroy` 中取消请求/定时器，避免已销毁组件 setState。
- 手动创建的 `$watch` 必须在 `beforeDestroy` 中调用返回的 `unwatch`；`watch` 选项注册的 watcher 由 Vue 在 `$destroy` 时自动 teardown（`vm._watchers` 清理），不需要手动取消，但回调里发起的异步任务仍需自己取消。
- 多个 watcher 的触发顺序按创建顺序（watch 选项按对象 key 注册顺序）；不要在 watcher A 的回调中假设 watcher B 还没执行，跨 watcher 的依赖用 computed 或显式调用统一入口。

官方链接：[Vue 2 API：watch](https://v2.cn.vuejs.org/v2/api/#watch)、[Vue 2 指南：异步更新队列](https://v2.cn.vuejs.org/v2/guide/reactivity.html#%E5%BC%82%E6%AD%A5%E6%9B%B4%E6%96%B0%E9%98%9F%E5%88%97)。

## 自测

1. 同一轮里连续改两次被监听值，watch 回调执行几次？
2. 为什么 watch 回调里读 DOM 需要 `$nextTick`？
3. deep 监听下如何可靠判断「哪个字段变了」？
