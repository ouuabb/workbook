## 概念

插槽是组件预留的内容出口：子组件决定「放在哪」，父组件决定「放什么」。子组件只写 `<slot />` 占位，父组件在自己的模板里写内容，Vue 编译后把这段内容挂到占位处。

默认插槽是不写 name 的那个出口，一个组件最多一个。它适合容器型组件：面板、卡片、弹窗只负责外框与布局，正文交给调用方，因此同一份子组件代码可以在不同页面装不同内容。

插槽内容不是 props。props 传数据，走子组件的声明与校验；插槽传模板片段，子组件不解析它。关键在作用域：插槽内容在父组件的模板作用域里编译，`{{ message }}` 读父组件的数据，子组件内部的变量在父模板里不可见。

需要子组件的数据时，要把值通过 `<slot :item='item' />` 向上传，这就是作用域插槽。默认插槽只解决「内容从哪来」，不解决「数据从哪来」。

## 最小示例

```vue
<!-- src/components/InfoCard.vue -->
<template>
  <section class='info-card'>
    <h2>{{ title }}</h2>
    <div class='info-card__body'>
      <!-- 不传内容时渲染后备文案 -->
      <slot>暂无内容</slot>
    </div>
  </section>
</template>

<script setup>
defineProps({
  title: { type: String, required: true },
})
</script>

<!-- 父组件用法：
<InfoCard title='构建状态'><p>最近一次构建成功。</p></InfoCard>
-->
```

## 边界与常见错误

- 在插槽里直接读子组件变量：`<InfoCard><p>{{ draft }}</p></InfoCard>` 中的 draft 在父作用域解析，子组件的 draft 读不到，只会得到 undefined 与渲染警告；要传数据就改用作用域插槽。
- 把默认插槽写成 `<slot name='default'>`：父级不写 `<template #default>` 时内容插不进去；默认出口用无 name 的 `<slot />`。
- 用 `v-if` 判断插槽有没有内容：`<slot v-if='...'>` 判断的是表达式，不是插槽；应在子组件用 `v-if='$slots.default'` 包住外壳。
- 以为插槽内容受子组件的 scoped 样式约束：插槽内容带父组件的 data-v 属性，子组件的 `.info-card p` 匹配不到，需要 `:slotted(p)` 或全局样式。

## 项目落点

- `vue-learning-lab/starters/vue3-project/src/components/AppShell.vue:54`：`<slot />` 是整站布局的默认出口，AppShell 只负责导航与页头，当前页面由父级决定。
- `vue-learning-lab/starters/vue3-project/src/App.vue:62`：`<AppShell>` 内部放 `<RouterView>`，演示布局组件与页面组件的作用域分工。
- 练习版第 8 阶段（组件通信）`vue-learning-lab/starters/vue3-project-exercises/src/components/AppShell.vue`：本卡的 @todo 练习位置，要求补全默认插槽并让页面内容通过它渲染。
- Vue2 对照：`vue2-project/src/components/AppPanel.vue:24` 的 `<slot></slot>` 与 Vue 3 默认插槽语义一致，Vue 2 的 `slot='default'` 写法在 Vue 3 改为 `#default`。

## 自测

1. 插槽内容在父组件还是子组件的作用域里编译？
2. 子组件有一份数据想交给插槽内容使用，应该改用什么插槽？
3. 父组件不传内容时，怎样显示后备文案？

<details>
<summary>参考答案</summary>

1. 在父组件作用域编译；子组件的 `<slot>` 只是占位。
2. 作用域插槽：`<slot :item='item' />`，父级用 `#default='{ item }'` 接收。
3. 把后备内容写在 `<slot>` 标签内部，父级不传时渲染它。

</details>