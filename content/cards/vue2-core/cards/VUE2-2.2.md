---
id: VUE2-2.2
title: 整体替换与不可变更新
series: 2
project_refs:
  - starters/vue2-project/src/views/CollectionsView.vue
  - starters/vue2-project/src/store/modules/collections.js
coverage_level: exercised
verification: 练习版 CollectionsView.vue:280 的 @todo；npm run check:coverage 通过
---

# VUE2-2.2 整体替换与不可变更新

## 概念

- Vue 2 侦测不到「原地改对象/数组内部」，但一定能侦测到**引用替换**：`this.list = nextList`。
- 不可变更新指先构造新对象/新数组，再整体赋回；它让「比较引用」成为可靠的变更信号。
- 常见写法：`map`、`filter`、`concat`、扩展运算符、`Object.assign({}, old, patch)`。
- 在 Vuex mutation 里也推荐整体替换，避免无意间共享旧引用导致 getter 不重算。

## 最小示例

```js
export default {
  data() {
    return {
      collections: [],
      draft: { id: '', name: '', requestIds: [] }
    }
  },
  methods: {
    renameCollection(id, name) {
      this.collections = this.collections.map(item =>
        item.id === id ? { ...item, name } : item
      )
    },
    addRequestToDraft(requestId) {
      this.draft = {
        ...this.draft,
        requestIds: this.draft.requestIds.concat(requestId)
      }
    },
    updateHeader(index, patch) {
      this.headers = this.headers.map((header, i) =>
        i === index ? { ...header, ...patch } : header
      )
    }
  }
}
```

## 边界与常见错误

- 只做浅拷贝：`{ ...obj }` 不会复制嵌套对象，深层修改仍会共享引用。
- 在 `computed` 里原地 `push` 依赖数组会引发无限更新或缓存失效，应先 `slice()` 再构造。
- 整体替换会丢弃未声明字段之外的原型/不可枚举属性，序列化对象时要注意。
- 替换数组后，旧数组上的引用（例如已传给子组件的 prop）不会自动同步，子组件要用 prop 而不是缓存旧引用。

## 项目落点

- `starters/vue2-project-exercises/src/views/CollectionsView.vue:280`（10.1.2 之外的 2.2.5）要求重命名集合后整体替换列表。
- `starters/vue2-project/src/store/modules/collections.js` 的 mutation 用 `state.items = state.items.map(...)` 更新单个集合。

## 自测

1. 为什么 `this.list.push(x)` 有时更新、有时不更新？
2. 写出把 `state.items` 中 id 匹配项改名且不修改原数组的表达式。
3. 浅拷贝的边界在哪里？嵌套数组怎么处理？

## 官方文档

- [Vue 2 指南：列表渲染（数组更新检测）](https://v2.cn.vuejs.org/v2/guide/list.html#%E6%95%B0%E7%BB%84%E6%9B%B4%E6%96%B0%E6%A3%80%E6%B5%8B)
- [Vue 2 指南：深入响应式原理](https://v2.cn.vuejs.org/v2/guide/reactivity.html)
