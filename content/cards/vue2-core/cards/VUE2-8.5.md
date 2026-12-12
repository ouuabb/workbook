---
id: VUE2-8.5
title: 过渡与动画
series: 8
project_refs:
  - starters/vue2-project/src/components/ToastHost.vue
  - starters/vue2-project/src/views/CollectionsView.vue
coverage_level: referenced
verification: 对照 Vue 2「过渡 & 动画」；给 ToastHost 加 transition 后观察 enter/leave class
---

# VUE2-8.5 过渡与动画

## 概念

- `<transition>` 包裹单个元素/组件，在 `v-if`、`v-show`、动态组件切换时应用进入/离开过渡。
- Vue 2 自动切换的 class：`v-enter`、`v-enter-active`、`v-enter-to`、`v-leave`、`v-leave-active`、`v-leave-to`（2.1.8+）。
- `name="fade"` 把前缀 `v-` 换成 `fade-`；`mode="out-in"` 控制新旧元素切换顺序。
- `<transition-group>` 用于列表，默认渲染 `<span>`，需要 `tag` 指定容器，并给每项稳定 `:key`。

## 最小示例

```vue
<template>
  <transition-group name="toast" tag="div" class="toast-stack">
    <div v-for="toast in toasts" :key="toast.id" class="toast">
      {{ toast.message }}
    </div>
  </transition-group>
</template>

<style>
.toast-enter-active,
.toast-leave-active {
  transition: opacity 0.2s ease, transform 0.2s ease;
}
.toast-enter,
.toast-leave-to {
  opacity: 0;
  transform: translateY(-8px);
}
.toast-leave-active {
  position: absolute;
}
</style>

<script>
export default {
  name: 'ToastList',
  props: { toasts: { type: Array, default: () => [] } }
}
</script>
```

## 边界与常见错误

- 过渡只对**单个根元素**生效；`<transition>` 内多个并列元素需要 `v-if`/`v-else` 或改用 transition-group。
- 列表项必须有稳定 key，否则过渡会错位。
- `v-show` 过渡需要元素初始渲染；`v-if` 首次为假时不会执行 enter。
- 离开动画期间元素仍在文档中，`position: absolute` 可避免布局跳动；Vue 2 没有 `<transition>` 的 `appear` 默认开启，需要显式 `appear`。

## 项目落点

- `starters/vue2-project/src/components/ToastHost.vue` 给 toast 列表加 `transition-group`，删除时淡出。
- `starters/vue2-project/src/views/CollectionsView.vue` 给空态/列表切换加 `fade` 过渡。

## 自测

1. Vue 2 的进入过渡有哪几个 class？分别在什么时机加？
2. `transition-group` 默认渲染什么标签？如何改？
3. 为什么列表过渡必须用稳定 key？
