---
id: VUE2-2.4
title: Object.freeze 与不可变快照
series: 2
project_refs:
  - starters/vue2-project/src/utils/storage.js
  - starters/vue2-project/src/store/plugins/persist.js
coverage_level: exercised
verification: 练习版 src/utils/storage.js:90 的 @todo；npm run check:coverage 通过
---

# VUE2-2.4 Object.freeze 与不可变快照

## 概念

- `Object.freeze(obj)` 让对象不可新增/删除/修改属性；Vue 2 检测到冻结对象会**跳过**响应式转换以省开销。
- 冻结适合「只读常量」：空快照、枚举表、初始种子数据；不适合需要后续修改的表单/列表。
- 冻结是浅冻结：嵌套对象仍可改，要递归冻结或使用 `deepFreeze` 工具。
- 用冻结对象做默认值时，务必返回新对象或只读使用，避免多个组件共享同一个可变引用。

## 最小示例

```js
// src/utils/storage.js
export const FROZEN_EMPTY_SNAPSHOT = Object.freeze({
  collections: [],
  history: [],
  environments: [],
  settings: {}
})

export function readSnapshot(key) {
  try {
    const raw = window.localStorage.getItem(key)
    if (!raw) return FROZEN_EMPTY_SNAPSHOT
    return JSON.parse(raw)
  } catch (error) {
    return FROZEN_EMPTY_SNAPSHOT
  }
}

// 需要修改时先拷贝，不能直接改冻结对象
export function cloneSnapshot(snapshot) {
  return {
    collections: snapshot.collections.slice(),
    history: snapshot.history.slice(),
    environments: snapshot.environments.slice(),
    settings: { ...snapshot.settings }
  }
}
```

## 边界与常见错误

- 直接 `FROZEN_EMPTY_SNAPSHOT.settings.theme = 'dark'` 在严格模式下抛 `TypeError`，非严格模式静默失败。
- 把冻结对象直接塞进 `data` 后，Vue 不会把它变成响应式；需要响应式就别冻结。
- `Object.freeze([])` 后 `push` 会抛错；空列表默认值要用 `() => []`，不要共享冻结数组。
- `JSON.parse(JSON.stringify(obj))` 会丢掉 `undefined`、函数与 `Date` 类型，不能当通用深拷贝。

## 项目落点

- `starters/vue2-project-exercises/src/utils/storage.js:90` 的 2.2.6 练习：实现只读空快照并在读取失败时复用。
- `starters/vue2-project/src/store/plugins/persist.js` 在 hydration 时对读到的快照做浅拷贝，避免污染常量。

## 自测

1. Vue 2 为什么跳过冻结对象的响应式转换？
2. 冻结对象嵌套里的数组还能 `push` 吗？
3. 读取失败时返回同一个冻结空快照，调用方需要注意什么？

## 官方文档

- [Vue 2 API：Object.freeze](https://v2.cn.vuejs.org/v2/api/#Object-freeze)
- [Vue 2 指南：深入响应式原理](https://v2.cn.vuejs.org/v2/guide/reactivity.html)
