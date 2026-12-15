---
id: VUE2-4.8
title: inheritAttrs 与多根节点限制
series: 4
project_refs:
  - starters/vue2-project/src/components/AppPanel.vue
  - starters/vue2-project/src/components/EmptyState.vue
coverage_level: exercised
verification: 练习版 AppPanel.vue:90 的 @todo；关闭 inheritAttrs 后确认属性不再落到根 section
---

# VUE2-4.8 inheritAttrs 与多根节点限制

## 概念

- Vue 2 组件**必须只有一个根元素**；多根节点会编译/运行时报错（Vue 3 才支持 Fragment）。
- `inheritAttrs: true`（默认）会把未声明为 prop 的属性自动加到根元素。
- 设为 `false` 后，属性不再自动落根，需在模板里 `v-bind="$attrs"` 指定真正接收的元素。
- 根元素同时接收 `class`/`style` 合并；`inheritAttrs: false` 不影响 class/style 的合并规则。

## 最小示例

```vue
<template>
  <div class="panel">
    <div class="panel__body">
      <input v-bind="$attrs" v-on="$listeners" />
    </div>
    <footer v-if="$slots.footer"><slot name="footer" /></footer>
  </div>
</template>

<script>
export default {
  name: 'SearchPanel',
  inheritAttrs: false,
  props: {
    title: { type: String, default: '' }
  }
}
</script>
```

## 边界与常见错误

- 模板里写两个并列根元素（如 `<header/><main/>`）在 Vue 2 中直接报错，必须包一层容器。
- `inheritAttrs: false` 后忘记绑定 `$attrs`，父组件传的 `id`、`data-*`、`aria-*` 会静默丢失。
- 把 `$attrs` 绑到多个元素会导致属性重复，应该只绑到语义上的目标元素。
- 根元素是组件（不是原生元素）时，属性会继续透传到那个组件的根，链路要逐层确认。

## 项目落点

- `starters/vue2-project-exercises/src/components/AppPanel.vue:90` 的 7.3.4 练习：关闭自动继承，把 `$attrs` 绑到面板内容区。
- `starters/vue2-project/src/components/EmptyState.vue` 保持单根，父组件的 `data-testid` 自动落到根节点。

## 补充：inheritAttrs、多根与 .sync/$listeners 组合（VUE2-15.4 并入）

- `inheritAttrs: false` 只阻止**非 prop 属性**自动落到组件根元素；`class`、`style`、`v-on` 原生监听（`.native`）仍会合并在根元素上，且不会进入 `$attrs`。`$attrs` 包含父级传入但未声明为 prop 的属性（`data-*`、`aria-*`、`id`、`placeholder` 等）；声明了 prop 的属性不会出现在 `$attrs` 中（即使没传值，也会以 prop 默认值/`undefined` 处理）。
- 透明封装写法：`inheritAttrs: false` + 根元素 `v-bind="$attrs"` + `v-on="$listeners"`，把外部属性与监听转发到内部真实控件；这样父级 `<AppInput v-model="name" @focus="..." />` 不会把 `placeholder`/`autocomplete` 散落到外层 div。若内部根节点有多个候选（Vue 2 组件只能有一个根节点），需要在根节点上决定属性落点。
- `$attrs` 是响应式对象（Vue 2.4+），父级更新传入属性后子组件能收到；不要在 data 中缓存 `this.$attrs` 的拷贝并期望自动同步，也不要解构 `$attrs` 后依赖响应式。`class`/`style` 在 Vue 2 中始终合并到根元素，不进入 `$attrs`；Vue 3 才把 class/style 纳入 `$attrs`，不要把 Vue 3 行为套到 Vue 2。
- 多根节点限制：Vue 2 **模板必须单根**；`functional: true` 组件可返回多节点但仍是单根入口（数组返回需包裹），`<template>` 不能直接作为组件根。多根需求用 `<div>` 容器或 Vue 3 才支持的多根 fragment，Vue 2 用容器包裹是唯一稳妥做法；`inheritAttrs: false` 也不能解决多根问题。
- `.sync` 可用于多个 prop，父级 `v-bind.sync="propsObj"` 会展开每个键；同时透传 `$attrs`/`$listeners` 时注意不要重复绑定 `.sync` 的 `update:xxx` 监听，避免同一次子组件更新触发两次赋值（通常无害但会造成重复逻辑/警告）。
- 组件选项顺序建议：`props` 声明要完整，未声明的字段才进 `$attrs`；`inheritAttrs` 放在组件选项顶层。不要依赖 `$attrs` 做业务逻辑判断，它面向透传。

官方链接：[Vue 2 API：vm.$attrs](https://v2.cn.vuejs.org/v2/api/#vm-attrs)、[Vue 2 指南：非 prop 特性](https://v2.cn.vuejs.org/v2/guide/components-props.html#%E9%9D%9E-Prop-%E7%89%B9%E6%80%A7)、[Vue 2 指南：自定义事件](https://v2.cn.vuejs.org/v2/guide/components-custom-events.html)。

## 自测

1. Vue 2 组件模板可以有多个根元素吗？
2. `inheritAttrs: false` 后属性去了哪里？
3. class/style 会进入 `$attrs` 吗？
