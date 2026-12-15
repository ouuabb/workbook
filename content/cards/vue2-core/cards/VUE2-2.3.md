---
id: VUE2-2.3
title: 数组与对象的变更检测
series: 2
project_refs:
  - starters/vue2-project/src/store/modules/collections.js
  - starters/vue2-project/src/store/modules/history.js
coverage_level: exercised
verification: 练习版 src/store/modules/collections.js:71 的 @todo；Vuex 单元行为在浏览器中验证
---

# VUE2-2.3 数组与对象的变更检测

## 概念

- Vue 2 对数组的 7 个变更方法做了包裹：`push`、`pop`、`shift`、`unshift`、`splice`、`sort`、`reverse`。
- `filter`、`map`、`concat`、`slice` 返回新数组，不修改原数组，赋值回去才触发更新。
- 对象属性通过 setter 追踪；新增/删除键需要 `Vue.set` / `Vue.delete`（或 `this.$set`）。
- 嵌套对象在初始化时递归转换；运行期新增的嵌套对象不会被自动转换，除非用 `$set` 放进去。

## 最小示例

```js
// Vuex mutation：数组变更方法可被侦测
export function removeRequest(state, requestId) {
  const index = state.items.findIndex(item => item.id === requestId)
  if (index !== -1) {
    state.items.splice(index, 1)
  }
}

// 对象新增字段：必须用 Vue.set
export function setActiveEnvironment(state, environmentId) {
  Vue.set(state.activeById, environmentId, true)
}

// 新增嵌套对象也要走 set
export function attachMeta(state, { id, meta }) {
  Vue.set(state.metaById, id, { ...meta, updatedAt: Date.now() })
}
```

## 边界与常见错误

- `state.items[index] = next` 不会触发；用 `splice(index, 1, next)` 或整体替换。
- `state.obj.newKey = value` 不会触发；用 `Vue.set(state.obj, 'newKey', value)`。
- `Vue.set` 不能用在根 state 上新增顶层键（根级响应式在 store 创建时已确定），应在模块 state 里预声明。
- 在 mutation 之外修改 state（组件里直接赋值）能绕过严格模式但破坏可追踪性，开发环境会报错。

## 项目落点

- `starters/vue2-project-exercises/src/store/modules/collections.js:71` 的 2.3.4 练习：删除集合内请求时用 `splice` 或整体替换。
- `starters/vue2-project/src/store/modules/history.js` 追加历史记录用 `unshift`，清空用 `splice(0)`。

## 自测

1. 哪 7 个数组方法被 Vue 2 改写？`filter` 算吗？
2. 给已有对象新增键，Vue 2 的正确写法是什么？
3. 为什么根 state 上不能 `Vue.set` 新键？

## 官方文档

- [Vue 2 指南：深入响应式原理](https://v2.cn.vuejs.org/v2/guide/reactivity.html)
- [Vue 2 指南：列表渲染（数组更新检测）](https://v2.cn.vuejs.org/v2/guide/list.html#%E6%95%B0%E7%BB%84%E6%9B%B4%E6%96%B0%E6%A3%80%E6%B5%8B)
