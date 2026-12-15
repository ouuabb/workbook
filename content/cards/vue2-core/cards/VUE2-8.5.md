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

## 补充：过渡类名、JS 钩子与 transition-group 边界（VUE2-15.10 并入）

- 进入类名（按顺序）：`v-enter`（进入起点，2.1.8 前存在）→ `v-enter-active`（过渡过程，定义 transition/animation 与时长）→ `v-enter-to`（进入终点，2.1.8+）。离开：`v-leave` → `v-leave-active` → `v-leave-to`。`v-enter`/`v-leave` 在 Vue 2.1.8+ 已从文档移除但框架仍会添加，过渡只需 `v-enter-active` 与 `v-enter-to`（离开同理），用 `<transition name="fade">` 时类名变为 `fade-enter` 等。
- 初始渲染：默认不应用过渡；需要首次出现也动画时加 `appear`，对应 `v-appear`/`v-appear-active`/`v-appear-to`（可用 `appear-class`/`appear-active-class`/`appear-to-class` 覆盖）。`v-show` 的过渡需要元素初始渲染时就在 DOM 中，否则第一次显示不会走过渡。
- JS 钩子：`before-enter(el)`、`enter(el, done)`、`after-enter(el)`、`enter-cancelled(el)`、`before-leave(el)`、`leave(el, done)`、`after-leave(el)`、`leave-cancelled(el)`；`enter`/`leave` 必须调用 `done()` 才会结束（没有 duration 检测时），配合 `:css="false"` 关闭 CSS 检测、完全交给 JS。`@enter="enter"` 等方法从组件 methods 绑定；`done` 是回调，不要漏调，否则过渡挂起、后续过渡不触发。
- 多个元素过渡：同一时刻 `<transition>` 只支持**一个**子元素，多个元素需用 `v-if`/`v-else` 或动态组件 `:is`；`v-if`/`v-else` 切换的同类元素必须加不同 `key`，否则 Vue 复用 DOM 不会触发过渡。`mode="out-in"` 先离开后进入，`mode="in-out"` 先进入后离开；不指定时两个同时进行，可能重叠错位。
- 多个元素同时存在时用 `<transition-group tag="div" name="list">`：必须为每个子项提供唯一 `key`；默认渲染 `span`，用 `tag` 指定容器（值应为普通 HTML 标签名，如 `div`/`ul`/`tbody`）；列表增删用 `v-enter`/`v-leave` 类，位置变化用 `v-move`（`move-class`），需要为 `*-move` 写过渡（如 `transition: transform .3s`），Vue 用 FLIP 算法自动处理位置变化。Vue 2 模板必须单根，`transition-group` 要渲染一个真实容器标签，不能像 Vue 3 那样 `tag` 不写时渲染 fragment。
- `<transition>` 只能包裹单个根节点元素/组件，多根会警告且不生效；子组件使用 `<transition>` 时，过渡类会应用到子组件**根元素**，子组件必须单根。`<keep-alive>` 与 transition 组合时需注意 `mode` 与缓存组件的进入/离开钩子。
- Vue 2 使用 `v-enter`/`v-leave` 类名；Vue 3 把进入起点改名为 `v-enter-from`、离开起点改名为 `v-leave-from`，并移除了 `v-enter`/`v-leave`。Vue 2 项目按本节类名写，不要把 Vue 3 类名混入。模板里组件名大小写不敏感，但推荐小写 `<transition>`/`<transition-group>`。

官方链接：[Vue 2 指南：进入/离开 & 列表过渡](https://v2.cn.vuejs.org/v2/guide/transitions.html)、[Vue 2 API：transition](https://v2.cn.vuejs.org/v2/api/#transition)、[Vue 2 API：transition-group](https://v2.cn.vuejs.org/v2/api/#transition-group)。

## 自测

1. Vue 2 的进入过渡有哪几个 class？分别在什么时机加？
2. `transition-group` 默认渲染什么标签？如何改？
3. 为什么列表过渡必须用稳定 key？
