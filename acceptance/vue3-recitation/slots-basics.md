# 验收单：slots-basics

- 练习：`vue3-recitation/stages/08-slots/18-slots-basics`
- 知识卡：VUE3R-8.1 插槽
- 验收版本：1

## 必过项

- [B1] `PanelCard.vue` 的模板包含具名作用域插槽 `header`（显式绑定 `title`）、带 `items` 和 `count` 绑定属性的默认插槽、具名插槽 `footer`，且都写了后备内容；脚本用 `useSlots` 取得 `slots`。
- [B2] `App.vue` 用 `<template #header="slotProps">` 接收整个作用域对象，显示 `slotProps.title` 和“插槽练习”，并显示 `items` 未暴露为“是”；用 `<template #default="{ items, count }">` 解构接收并显示数量和条目；初始 footer 未填，显示“默认页脚”和“没有传入 footer”，第一个面板的 useSlots 显示 header 有、footer 无（第二个面板只传默认插槽，会显示 header 无、footer 无）。
- [B3] 点击“切换 footer”后 footer 显示“父级页脚”和“传入了 footer”，第一个面板的 useSlots 显示 footer 有；再次点击恢复默认页脚、“没有传入 footer”和 footer 无。
- [B4] `App.vue` 中 footer 模板写在 default 和 header 模板之前，但页面输出顺序仍按 `PanelCard.vue` 的 header、默认内容、footer 出口显示，说明出口位置由插槽名字决定，与父组件模板书写顺序无关。
- [B5] `PanelCard.vue` 有 `<style scoped>` 且包含 `:slotted(.slot-highlight)`，`App.vue` 的插槽内容带有 `slot-highlight` 类获得高亮；`App.vue` 有 `<style scoped>` 命中父级插槽内容的 `.parent-slot-label`，体现父级 scoped 与子组件 `:slotted()` 的样式作用域。
- [B6] `App.vue` 在第二个 `PanelCard` 标签内直接写顶层内容（不包在 `template` 里）显示 `parentTitle` 和调用 `toggleParentTitle` 的按钮，内容进入默认插槽且不再显示后备内容“默认内容”；点击按钮后父级标题在“父级标题 A”和“父级标题 B”之间切换，说明插槽内容在父组件作用域编译并读取父组件响应式数据。
- [C1] 只修改 `src/App.vue` 和 `src/PanelCard.vue` 中 `TODO` 标记的代码范围；保留模板其他结构、两个 `<style scoped>` 块、入口，不引入额外依赖。

## 理解题

- [U1] 插槽内容在哪个作用域里编译、读取谁的数据？子组件的 scoped 样式怎样才能作用到插槽内容？
  - 关键点：插槽内容在父组件模板作用域里编译，读取父组件数据并带父组件的 scope 属性；子组件 scoped 样式默认不命中插槽内容，要用 :slotted()。
- [U2] 作用域插槽的数据从哪里来？具名插槽也能有作用域吗？父组件怎么接收整个对象或解构所需字段？哪些字段会暴露给父级？
  - 关键点：数据由子组件在 slot 上绑定属性提供，默认插槽和具名插槽都能通过绑定的属性把子组件数据传给父组件；父组件用 #name="props" 接收整个对象或解构所需字段；只有 slot 上显式绑定的字段会暴露给父级。
- [U3] $slots 是响应式数据吗？怎么判断某个插槽有没有传？在 script setup 里怎么获取？
  - 关键点：$slots 不是响应式数据；在模板里用 v-if 直接读 $slots 判断，script setup 用 useSlots 获取，不能解构后长期保存或依赖 computed 缓存；插槽存在不代表内容非空。
- [U4] 父组件把具名插槽模板写在不同的先后顺序，会影响渲染位置吗？父组件没有填写的出口显示什么？直接写在子组件标签里的顶层内容会进入哪个插槽？
  - 关键点：出口位置由子组件中 slot 的名字决定，与父组件 template 的书写顺序无关；父组件没有填写的出口显示子组件的后备内容；直接写在子组件标签里的顶层内容会传给默认插槽，也可以写 `<template #default>` 填充默认插槽。

## 不检查

- 页面布局、配色、字体和额外装饰。
- 本练习没有要求的其他功能、路由或依赖。
