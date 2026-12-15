---
id: VUE2-5.7
title: $nextTick 与更新队列
series: 5
project_refs:
  - starters/vue2-project/src/components/ResponsePanel.vue
  - starters/vue2-project/src/components/AppInput.vue
coverage_level: exercised
verification: 练习版 ResponsePanel.vue:203 的 @todo；修改结果后 $nextTick 读取 scrollHeight 为新值
---

# VUE2-5.7 $nextTick 与更新队列

## 概念

- Vue 2 的 DOM 更新是异步批处理的：数据变化后不会立刻改 DOM，而是把 watcher 推入队列，在微任务里 flush。
- `this.$nextTick(cb)` 在本次 DOM 更新完成后执行 cb；不传 cb 时返回 Promise（2.1+）。
- 同一轮里多次改数据只触发一次渲染；`$nextTick` 回调在渲染之后、同一微任务队列中执行。
- 在 `mounted` 里通常不需要 `$nextTick`，因为 DOM 已就绪；在数据变化后立即读 DOM 才需要。

## 最小示例

```js
export default {
  name: 'ResultPanel',
  data() {
    return { result: null, expanded: false }
  },
  methods: {
    async showResult(result) {
      this.result = result
      this.expanded = true
      // 此时 DOM 还是旧的
      const before = this.$refs.body.scrollHeight
      await this.$nextTick()
      // 此时 DOM 已更新
      const after = this.$refs.body.scrollHeight
      this.$refs.body.scrollTop = after
      this.$emit('measured', { before, after })
    },
    focusInput() {
      this.expanded = true
      this.$nextTick(() => {
        this.$refs.search && this.$refs.search.focus()
      })
    }
  }
}
```

## 边界与常见错误

- `$nextTick` 不等待接口/图片加载，只等待 Vue 的 DOM 补丁完成。
- 在 `$nextTick` 回调里再改数据会触发新一轮更新，必要时用 `await this.$nextTick()` 连续等待。
- 组件销毁后调用 `$nextTick` 仍会执行回调，但 `$refs` 可能已为空，要判空。
- Vue 2 的 `$nextTick` 使用微任务（Promise/MutationObserver），不是 `setTimeout`；不要用固定延时替代。

## 项目落点

- `starters/vue2-project-exercises/src/components/ResponsePanel.vue:203` 的 6.1.5 练习：展开结果后 `$nextTick` 读取高度并滚动。
- `starters/vue2-project/src/components/AppInput.vue` 在显示错误后 `$nextTick` 聚焦输入框。

## 自测

1. 数据变化后立刻读 DOM 为什么会得到旧值？
2. `$nextTick()` 不传回调返回什么？
3. `$nextTick` 会等待接口返回吗？

## 官方文档

- [Vue 2 API：Vue.nextTick](https://v2.cn.vuejs.org/v2/api/#Vue-nextTick)
