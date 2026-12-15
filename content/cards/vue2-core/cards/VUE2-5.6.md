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
// 子组件 MyPanel
export default {
  name: 'MyPanel',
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

## 补充：完整顺序、mixins 与 v-if 重建（VUE2-15.14 并入）

- 首次挂载（父 P、子 C）：`P beforeCreate` → `P created` → `P beforeMount` → `C beforeCreate` → `C created` → `C beforeMount` → `C mounted` → `P mounted`。父 `mounted` 一定晚于所有子组件 `mounted`，但父 `mounted` 时子组件可能尚未完成异步子组件加载（Vue 2 不支持 async 组件在父 mounted 前等待）。
- 更新（父数据变化引起子重渲染）：`P beforeUpdate` → `C beforeUpdate` → `C updated` → `P updated`。如果只是子组件自身数据变化，则只触发子的 `beforeUpdate`/`updated`，父不参与。`updated` 中改状态可能再次触发更新，必须有终止条件。
- 销毁：`P beforeDestroy` → `C beforeDestroy` → `C destroyed` → `P destroyed`；`v-if` 为假、父组件销毁、路由组件切换（无 keep-alive）都会触发。`v-if` 为真重建时重新走完整创建/挂载顺序，子组件旧状态丢失。
- mixin / extends 的顺序：`extends` 先于 `mixin`、`mixin` 先于组件自身；同名钩子会合并成数组并**全部执行**（不是覆盖），因此 mixin 的 `mounted` 先于组件 `mounted`。`data` 同名键以组件自身优先，`methods`/`computed`/`watch` 同名时后注册覆盖前者（Vue 2 实际为后者覆盖，组件自身优先于 mixin）；不要在 mixin 与组件中依赖同名钩子的执行细节做初始化顺序假设。
- 生命周期钩子不要写成箭头函数（`this` 不对），也不要在 `beforeCreate` 中访问 data/computed；异步请求放 `created`，DOM 操作放 `mounted`，清理放 `beforeDestroy`。
- 父子组件通过 props/events 通信，不要用 `$parent`/`$children` 假设生命周期顺序来取值；如需父组件等子组件就绪，用事件回调或显式方法调用（`$refs`）。

官方链接：[Vue 2 指南：生命周期图示](https://v2.cn.vuejs.org/v2/guide/instance.html#%E5%AE%9E%E4%BE%8B%E7%94%9F%E5%91%BD%E5%91%A8%E6%9C%9F%E9%92%A9%E5%AD%90)、[Vue 2 指南：混入](https://v2.cn.vuejs.org/v2/guide/mixins.html)。

## 自测

1. 父 `mounted` 时子组件处于什么状态？
2. 更新阶段父子钩子的顺序是什么？
3. 为什么不能在子 `mounted` 里假设父组件已完成异步初始化？
