## 概念
具名插槽给子组件的多个内容出口分别命名：子组件用 `<slot name='header' />` 声明出口，父组件用 `<template #header>…</template>` 往对应出口填内容。没有名字的 `<slot />` 是默认插槽，一个组件只有一个。

它解决的是内容分区问题。AppPanel 需要把标题区、操作区、主体、页脚拆成四个可替换区域；如果只用一个默认插槽，父组件只能整块替换，内部结构就被写死。

填充顺序与书写顺序无关：父组件写在前面的 `#footer` 仍然进页脚。子组件可以在插槽内放后备内容，父组件不填时显示后备。名字由子组件单方面决定，父组件拼错名字不会报错——那段内容会掉进默认插槽，或者直接不渲染。

具名插槽只负责把内容送到正确的出口，不负责传数据；需要子组件把状态交给父级时用作用域插槽，需要判断父级到底填没填时用 `$slots`。

## 最小示例
```vue
<!-- src/components/PanelBox.vue -->
<template>
  <section class='box'>
    <header v-if='title || $slots.header'>
      <slot name='header'><h2>{{ title }}</h2></slot>
    </header>
    <div class='box__body'><slot /></div>
    <footer v-if='$slots.footer'><slot name='footer' /></footer>
  </section>
</template>
<script setup>
defineProps({ title: { type: String, default: '' } })
</script>
```
父组件：`<PanelBox title='请求详情'><template #header>…</template><template #footer>…</template>正文</PanelBox>`。

## 边界与常见错误
- 忘记用 `<template #header>` 包裹，直接把内容写在组件标签里：内容全部进默认插槽，具名出口为空，且没有警告。
- 名字拼写或大小写不一致：`#Header` 与 `name='header'` 不匹配；HTML 模板还会把属性名转小写，建议统一 kebab-case。
- 把 `#actions` 写在普通 `<div>` 上：`v-slot` 只能放在 `<template>` 或组件标签上，写在 div 上不生效。
- 父级用 `v-if` 控制插槽内容，以为条件为假就等于没传：模板里只要写了 `#actions`，子组件 `$slots.actions` 就存在，只是渲染为空。
- 子组件在插槽外层又包一层 `v-if`，父级传了内容也不显示；先检查条件是否包含 `$slots`。

## 项目落点
- `vue3-project/src/components/AppPanel.vue`：13-16 行 `<slot name='header'>` 内放后备标题与副标题；17 行 `<div v-if='$slots.actions'><slot name='actions' /></div>`；30-32 行 `<footer v-if='$slots.footer'>` 单独控制页脚。父级传 `#header` 时覆盖后备内容。
- `vue3-project/src/views/DashboardView.vue`：390 行 `<template #actions>` 往 AppPanel 操作区放刷新按钮，默认插槽放快速请求表单。
- 练习版第 8 阶段 `vue3-project-exercises/src/components/AppPanel.vue` 是同一份契约：按 spec §7 在 TODO 处标 `@card VUE3-8.1.2`，练习是把 `slot name='actions'` 补成具名出口并接上父级 `#actions`。
- Vue2 对照：`vue2-project/src/components/AppPanel.vue` 用 `<slot name='title' :fallback='title' :desc='desc'>` 与 `<slot name='actions'>`；Vue 2.6 前父级写 `slot='actions'`，2.6 起可用 `#actions`，Vue 3 统一为 `#`。

## 自测
1. 子组件有 `header`、`footer` 两个具名出口和一个默认出口，父组件只写了 `#footer`，主体内容会显示在哪里？
2. 为什么父组件把 `#actions` 拼成 `#action` 时页面不报错？
3. 具名插槽与作用域插槽各自解决什么问题？

<details>
<summary>参考答案</summary>

1. 父组件标签内的非 template 内容进默认出口，页脚进 `footer` 出口，`header` 显示子组件的后备内容。
2. 插槽名是运行时按字符串匹配的，拼错的名字在子组件里没有对应出口；那段内容既不会进具名出口，也不会自动回退到默认出口，通常整体不渲染。
3. 具名插槽解决内容分区，父级决定每一块放什么；作用域插槽解决数据外传，子组件把内部状态通过 slot prop 交给父级渲染。

</details>