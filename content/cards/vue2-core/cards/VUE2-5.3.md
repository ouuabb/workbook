---
id: VUE2-5.3
title: updated 与避免更新循环
series: 5
project_refs:
  - starters/vue2-project/src/components/ResponsePanel.vue
  - starters/vue2-project/src/components/ToastHost.vue
coverage_level: exercised
verification: 练习版 ResponsePanel.vue:213 的 @todo；滚动到底部后不再触发额外更新
---

# VUE2-5.3 updated 与避免更新循环

## 概念

- `beforeUpdate` 在数据变化后、虚拟 DOM 重新渲染前调用；`updated` 在重新渲染并打补丁后调用。
- 只有组件**实际重新渲染**才会触发；父组件更新但子组件 props 未变时，子组件不一定触发。
- `updated` 里适合做「依赖新 DOM 的测量/滚动」，但不能再修改参与渲染的响应式数据。
- 需要根据新 DOM 再改数据时，先设守卫条件或改用 `$nextTick` + 一次性标记。

## 最小示例

```js
export default {
  name: 'ResultPanel',
  props: {
    result: { type: Object, default: null }
  },
  data() {
    return { autoScrolled: false }
  },
  updated() {
    // 仅当结果变化且尚未自动滚动时执行一次
    if (!this.result || this.autoScrolled) return
    const panel = this.$refs.body
    if (panel) {
      panel.scrollTop = panel.scrollHeight
      this.autoScrolled = true // 改 data 会再触发一次 updated，但守卫阻止递归
    }
  },
  watch: {
    result() {
      this.autoScrolled = false
    }
  }
}
```

## 边界与常见错误

- 在 `updated` 里无条件 `this.count++` 会无限循环；Vue 会直到栈溢出或达到更新上限。
- `updated` 不保证所有子组件都已更新完毕；需要等整个队列用 `$nextTick`。
- 父组件 `updated` 时子组件可能还没更新；跨层级测量放到 `$nextTick` 更稳。
- 用 `v-if` 销毁/重建的组件不会走 `updated`，而是重新走创建流程。

## 项目落点

- `starters/vue2-project-exercises/src/components/ResponsePanel.vue:213` 的 5.1.3 练习：结果更新后自动滚动到底部，并用标记避免循环。
- `starters/vue2-project/src/components/ToastHost.vue` 在新 toast 进入后于 `updated` 调整容器高度。

## 自测

1. `beforeUpdate` 时 DOM 是新的还是旧的？
2. 为什么在 `updated` 里改数据容易死循环？
3. 如何保证「只自动滚动一次」？

## 官方文档

- [Vue 2 API：updated](https://v2.cn.vuejs.org/v2/api/#updated)
- [Vue 2 指南：实例与生命周期](https://v2.cn.vuejs.org/v2/guide/instance.html#%E7%94%9F%E5%91%BD%E5%91%A8%E6%9C%9F%E5%9B%BE%E7%A4%BA)
