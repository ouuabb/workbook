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

## 自测

1. 同一轮里连续改两次被监听值，watch 回调执行几次？
2. 为什么 watch 回调里读 DOM 需要 `$nextTick`？
3. deep 监听下如何可靠判断「哪个字段变了」？
