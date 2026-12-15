---
id: VUE2-1.4
title: 条件渲染、列表渲染与 key
series: 1
project_refs:
  - starters/vue2-project/src/views/CollectionsView.vue
  - starters/vue2-project/src/views/HistoryView.vue
  - starters/vue2-project/src/components/EmptyState.vue
coverage_level: referenced
verification: 在 CollectionsView 的 v-for 列表上临时删除 :key，观察复用错位；读官方「列表渲染」文档
---

# VUE2-1.4 条件渲染、列表渲染与 key

## 概念

- `v-if` 是真条件渲染，会销毁/重建组件与事件监听；`v-show` 只切换 `display`，初始渲染都会执行。
- `v-else-if`、`v-else` 必须紧跟在 `v-if` 元素之后，中间不能插其他元素。
- `v-for` 的推荐顺序是 `(item, index) in list`；对象可以 `(value, key, index) in obj`。
- `:key` 帮助 Vue 2 的虚拟 DOM diff 识别节点身份。列表项有内部状态（输入框、组件实例）时必须用稳定唯一值。

## 最小示例

```vue
<template>
  <section>
    <MyButton v-if="loading" disabled>加载中…</MyButton>
    <EmptyPlaceholder v-else-if="!requests.length" title="还没有请求" />
    <ul v-else class="request-list">
      <li v-for="(request, index) in requests" :key="request.id">
        <span>{{ index + 1 }}. {{ request.method }}</span>
        <strong>{{ request.url }}</strong>
        <button @click="remove(request.id)">删除</button>
      </li>
    </ul>
  </section>
</template>

<script>
import MyButton from '@/components/MyButton.vue'
import EmptyPlaceholder from '@/components/EmptyPlaceholder.vue'

export default {
  name: 'RequestList',
  components: { MyButton, EmptyPlaceholder },
  props: { requests: { type: Array, required: true }, loading: Boolean },
  methods: {
    remove(id) {
      this.$emit('remove', id)
    }
  }
}
</script>
```

## 边界与常见错误

- Vue 2 中 `v-for` 与 `v-if` 同级时 `v-for` 优先级更高，`v-if` 拿不到当前项；应把 `v-if` 移到外层 `<template>` 或先过滤列表。
- 用数组下标当 key 在 splice 后会错位；用 `Math.random()` 当 key 会导致整列重建。
- `v-if` 与 `v-show` 混用：频繁切换用 `v-show`，权限/懒加载用 `v-if`。
- 对同一元素同时用 `v-if` 和 `v-for` 在 Vue 2 里可行但不推荐，Vue 3 已调整优先级，迁移时要特别小心。

## 项目落点

- `starters/vue2-project/src/views/CollectionsView.vue` 的集合列表用 `v-for` + `:key="collection.id"`。
- `starters/vue2-project/src/views/HistoryView.vue` 按状态过滤后渲染历史记录，空态交给 `EmptyState`。
- `starters/vue2-project/src/components/EmptyState.vue` 用 `v-if` 控制图标与文案的显示。

## 自测

1. 列表项里有输入框时，为什么不能用 index 当 key？
2. `v-for` 与 `v-if` 同级时 Vue 2 的执行顺序是什么？如何修正？
3. `v-show` 首次渲染会执行子组件生命周期吗？
