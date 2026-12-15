---
id: VUE2-8.1
title: 插槽基础与后备内容
series: 8
project_refs:
  - starters/vue2-project/src/components/AppPanel.vue
  - starters/vue2-project/src/components/EmptyState.vue
coverage_level: referenced
verification: 对照 Vue 2「插槽」文档；在 AppPanel 不传内容时观察后备文案
---

# VUE2-8.1 插槽基础与后备内容

## 概念

- `<slot>` 是内容分发出口；父组件写在子组件标签内的内容会替换 `<slot>`。
- `<slot>` 内部的内容是**后备内容**，父组件没传时才显示。
- 默认插槽可以出现多次，但同一份内容会被渲染多次；具名插槽按 name 匹配。
- 插槽内容是父组件作用域编译的，能访问父组件数据，不能直接访问子组件数据（作用域插槽除外）。

## 最小示例

```vue
<!-- MyPanel.vue -->
<template>
  <section class="panel">
    <header class="panel__header">{{ title }}</header>
    <div class="panel__body">
      <slot>
        <p class="panel__empty">暂无内容</p>
      </slot>
    </div>
  </section>
</template>

<script>
export default {
  name: 'MyPanel',
  props: { title: { type: String, default: '' } }
}
</script>
```

```vue
<!-- 父组件 -->
<MyPanel title="请求详情">
  <p>{{ request.url }}</p>
</MyPanel>
```

## 边界与常见错误

- 父组件写了空白/注释也算「传了内容」，后备内容可能不显示。
- 插槽内容在父组件作用域渲染，子组件 data 在默认插槽里不可见。
- 多个 `<slot>` 共用默认内容时，父组件只写一份会重复渲染。
- Vue 2.6 起推荐 `v-slot`；旧 `slot="name"` 语法仍可用，但不要在同一模板混用两套。

## 项目落点

- `starters/vue2-project/src/components/AppPanel.vue` 的默认插槽承载面板正文，未传时显示空态文案。
- `starters/vue2-project/src/components/EmptyState.vue` 用默认插槽放操作按钮。

## 补充：$slots、$scopedSlots 与编译作用域（VUE2-15.5 并入）

- 默认插槽写法：子组件 `<slot>后备内容</slot>`；父组件在组件标签内写内容即填入。后备内容只在父级**没有提供任何插槽内容**时渲染（空白/注释不算内容）；父级传入的内容在**父组件作用域**编译，后备内容在**子组件作用域**编译，因此后备内容里不能访问父级数据。
- 具名插槽：子组件 `<slot name="header" />`，父组件 `<template v-slot:header>...</template>`（2.6+）或旧写法 `slot="header"`；默认插槽名是 `default`，未指定 name 的 `<slot>` 也是 default。多个具名插槽必须用 `<template>` 承载（`v-slot` 只能写在 `<template>` 或组件标签上，普通元素上写 `v-slot` 不生效），`v-slot:header` 可简写 `#header`。
- 动态插槽名（2.6+）：`<template v-slot:[slotName]>...</template>`，`slotName` 是父级作用域表达式；`#[slotName]` 同样有效（注意 in-DOM 模板中会被小写化，SFC 无此问题）。动态插槽名求值为空/非法时有编译边界，先保证是合法字符串；Vue 2 不支持 `v-slot` 对象解构式批量声明。
- 作用域插槽：子组件 `<slot :item="item" :index="idx" />` 把数据传给插槽；父组件 `<template v-slot:default="{ item, index }">`（或 `v-slot="{ item, index }"` 简写）接收。插槽 props 只能从子组件传给父插槽内容，方向与普通 props 相反；插槽内容不是父组件 data，不能被父组件直接当作响应式值修改，也不要写回子组件状态。
- `$slots`：实例属性，渲染时把插槽内容编译成 VNode 的对象（键为插槽名，值为 VNode 或 VNode 数组，未提供则为 `undefined`）；**非响应式**，不能在 computed 中依赖它并在模板里期待父级插槽变化自动更新，也不要在 `mounted` 中缓存后长期使用。用于在 render 函数中手动分发：`h('div', this.$slots.default)`，或判断 `this.$slots.default` 是否存在来决定是否渲染包裹层。
- `$scopedSlots`：实例属性，对象里每个插槽都是**函数** `props => VNode[]`；Vue 2.6+ 起普通具名插槽也会出现在 `$scopedSlots` 中（正常插槽以无参数函数形式），2.6 之前只包含作用域插槽。在 render 函数里用 `this.$scopedSlots.default({ item })` 调用，或用 `this.$scopedSlots.header` 存在性判断；`$scopedSlots` 同样是渲染期快照，非响应式数据源。
- Vue 2.6+ 统一用 `v-slot` 语法；2.6 之前 `slot-scope` 仍可用但不再推荐，新代码不要混用 `slot`/`slot-scope` 与 `v-slot` 两套写法。`$slots` 与 `$scopedSlots` 在模板里通常不需要直接访问，透明包装组件/表格/列表渲染器等需要手动控制插槽时才用。

官方链接：[Vue 2 指南：插槽](https://v2.cn.vuejs.org/v2/guide/components-slots.html)、[Vue 2 API：vm.$slots](https://v2.cn.vuejs.org/v2/api/#vm-slots)、[Vue 2 API：vm.$scopedSlots](https://v2.cn.vuejs.org/v2/api/#vm-scopedSlots)。

## 自测

1. `<slot>` 里的后备内容何时显示？
2. 默认插槽内容能访问子组件 data 吗？
3. 为什么父组件写一个空行也可能让后备内容消失？
