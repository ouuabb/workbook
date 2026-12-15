---
id: VUE2-6.1
title: ref 获取 DOM 节点
series: 6
project_refs:
  - starters/vue2-project/src/views/SettingsDataView.vue
  - starters/vue2-project/src/components/AppInput.vue
coverage_level: exercised
verification: 练习版 SettingsDataView.vue:305 的 @todo；导出前通过 $refs 读取 textarea 内容
---

# VUE2-6.1 ref 获取 DOM 节点

## 概念

- 在原生元素上写 `ref="name"`，`this.$refs.name` 得到该 DOM 元素。
- `$refs` 在渲染完成后填充；`mounted` 之前、`v-if` 为假、`v-for` 未渲染时都可能是 `undefined`。
- 同一组件内 ref 名唯一；`v-for` 中同名 ref 会得到数组，但顺序不保证，不推荐依赖。
- 获取 DOM 后可以直接调用原生 API（focus、select、scrollIntoView、getBoundingClientRect）。

## 最小示例

```vue
<template>
  <section>
    <textarea ref="payload" v-model="payload" rows="8"></textarea>
    <button @click="selectAll">全选</button>
    <button @click="scrollToBottom">滚到底部</button>
  </section>
</template>

<script>
export default {
  name: 'PayloadEditor',
  data() {
    return { payload: '{}' }
  },
  methods: {
    selectAll() {
      const textarea = this.$refs.payload
      if (textarea) {
        textarea.focus()
        textarea.select()
      }
    },
    scrollToBottom() {
      const textarea = this.$refs.payload
      if (textarea) textarea.scrollTop = textarea.scrollHeight
    }
  }
}
</script>
```

## 边界与常见错误

- 在 `created` 里访问 ref 一定是 `undefined`；改到 `mounted` 或 `$nextTick`。
- ref 不是响应式的，`this.$refs.x` 变化不会触发重新渲染；不要把它放进 computed 依赖。
- `v-if` 切换会销毁/重建元素，旧 ref 失效；使用前判空。
- ref 名不要与 data/props 重名，避免 `this.$refs` 与实例属性混淆。

## 项目落点

- `starters/vue2-project-exercises/src/views/SettingsDataView.vue:305` 的 6.1.1 练习：点击导出时通过 `$refs.exportBox` 读取只读文本框内容。
- `starters/vue2-project/src/components/AppInput.vue` 暴露 `focus()`，内部通过 `$refs.input` 调用原生 focus。

## 自测

1. 为什么 `created` 里拿不到 DOM ref？
2. `v-if` 为假时 ref 是什么？
3. `$refs` 是响应式的吗？

## 官方文档

- [Vue 2 API：ref](https://v2.cn.vuejs.org/v2/api/#ref)
