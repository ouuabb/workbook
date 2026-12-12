---
id: VUE2-5.6
title: 父子组件的生命周期顺序
series: 5
project_refs:
  - starters/vue2-project/src/views/CollectionDetailView.vue
  - starters/vue2-project/src/components/AppPanel.vue
coverage_level: exercised
verification: 练习版 CollectionDetailView.vue:287 的 @todo；控制台日志验证父 beforeUpdate → 子 beforeUpdate → 子 updated → 父 updated
---

# VUE2-5.6 父子组件的生命周期顺序

## 概念

- 创建/挂载：父 `beforeCreate` → 父 `created` → 父 `beforeMount` → 子创建与挂载 → 子 `mounted` → 父 `mounted`。
- 更新：父 `beforeUpdate` → 子 `beforeUpdate` → 子 `updated` → 父 `updated`。
- 销毁：父 `beforeDestroy` → 子 `beforeDestroy` → 子 `destroyed` → 父 `destroyed`。
- 结论：父组件在 `mounted` 时可以安全访问子组件实例；子组件不要在 `mounted` 里假设父组件已完成挂载后的异步逻辑。

## 最小示例

```js
// 父组件
export default {
  name: 'CollectionDetail',
  data() {
    return { collection: null }
  },
  created() {
    console.log('parent created')
  },
  mounted() {
    // 子组件已经 mounted，可以访问 $refs
    console.log('parent mounted', this.$refs.panel)
  },
  beforeUpdate() {
    console.log('parent beforeUpdate')
  },
  updated() {
    console.log('parent updated')
  }
}
```

```js
// 子组件 AppPanel
export default {
  name: 'AppPanel',
  mounted() {
    console.log('child mounted')
  },
  beforeUpdate() {
    console.log('child beforeUpdate')
  },
  updated() {
    console.log('child updated')
  }
}
```

## 边界与常见错误

- 父 `created` 早于子组件创建，此时 `$refs` 一定为空。
- 子组件 `mounted` 时父组件还没 `mounted`，子组件不要直接调用父组件的初始化方法。
- 父组件更新但子组件 props 未变时，子组件可能不触发 `updated`，不要用它做「父更新」的信号。
- 动态组件切换时，旧组件 `beforeDestroy`/`destroyed` 先于新组件创建完成，注意共享状态清理顺序。

## 项目落点

- `starters/vue2-project-exercises/src/views/CollectionDetailView.vue:287` 的 5.1.6 练习：在父组件 `mounted` 里读取子面板的 `$el` 并打印生命周期顺序。
- `starters/vue2-project/src/components/AppPanel.vue` 在 `mounted` 中注册滚动监听，父组件在 `mounted` 中初始化数据。

## 自测

1. 父 `mounted` 时子组件处于什么状态？
2. 更新阶段父子钩子的顺序是什么？
3. 为什么不能在子 `mounted` 里假设父组件已完成异步初始化？
