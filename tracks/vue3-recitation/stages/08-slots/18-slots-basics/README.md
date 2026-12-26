# 插槽

对应线上知识卡：[VUE3R-8.1 插槽](https://cordis.234.wiki/cards/f64c49ce-7d58-4683-953f-84faa9c5c5e7)

## 目标

用默认、具名和作用域插槽填充内容，观察后备内容、`$slots` 判断、useSlots、出口顺序无关、样式作用域，以及插槽内容读取父组件数据和直接写在子组件标签里的顶层内容进入默认插槽。

## 运行

在仓库根目录执行：

```bash
npm install --prefix tracks/vue3-recitation
npm run ex -- vue3-recitation slots-basics
```

只想换端口时加 `--port 5174`。

## 任务

1. 在 `src/PanelCard.vue` 的 header 位置写具名作用域插槽 `<slot name="header" :title="title">默认标题</slot>`，默认位置写 `<slot :items="items" :count="items.length">默认内容</slot>`，footer 位置写 `<slot name="footer">默认页脚</slot>`。
2. 在 `src/App.vue` 用 `<template #header="slotProps">` 接收整个作用域对象，显示 `slotProps.title` 和“插槽练习”，并显示“items 是否未暴露：是”（header 只显式绑定了 title，`slotProps.items` 为 undefined）；用 `<template #default="{ items, count }">` 解构接收并显示数量和条目。给插槽内容加上 `class="slot-highlight"`。
3. 在 `src/App.vue` 已有的 `<template v-if="showFooter" #footer>` 中填“父级页脚”，并给内容加 `class="slot-highlight"`，使 `showFooter` 为 true 时才传入 footer 插槽。footer 模板在源码里写在 default 和 header 之前，观察页面仍按子组件出口顺序显示。
4. 在 `src/PanelCard.vue` 从 `vue` 导入 `useSlots`，用 `const slots = useSlots()` 替换占位对象，观察模板里的 `useSlots 检查` 能显示 header 和 footer 是否传入（不要放进 computed）。
5. 在 `src/PanelCard.vue` 用 `v-if="$slots.footer"` / `v-else` 写出“传入了 footer”和“没有传入 footer”，观察切换 footer 时判断和后备内容的变化。
6. 观察样式作用域：`PanelCard.vue` 的 `<style scoped>` 用 `:slotted(.slot-highlight)` 才能命中的父级插槽内容，`App.vue` 的 `<style scoped>` 让 `.parent-slot-label` 加粗并带下划线。
7. 在 `src/App.vue` 第二个 `PanelCard` 标签内直接写顶层内容（不要包在 `template` 里）：显示 `parentTitle` 并放一个点击调用 `toggleParentTitle` 的按钮，给这段内容加 `class="slot-highlight"`；观察这段顶层内容进入默认插槽并读取父组件响应式数据。

## 自检

- 第一个面板初始 header 显示“面板标题 · 插槽练习”，并显示“items 是否未暴露：是”；默认插槽显示“共 3 项：Vue / Vite / Pinia”；footer 显示“默认页脚”和“没有传入 footer”。
- 第二个面板的默认插槽显示父级标题“父级标题 A”和一个调用 `toggleParentTitle` 的按钮（不再显示后备内容“默认内容”）；点击按钮后父级标题变为“父级标题 B”，再点切回“父级标题 A”，说明直接写在子组件标签里的顶层内容进入默认插槽并读取父组件响应式数据。
- 页面初始第一个面板的 useSlots 检查显示 header 有、footer 无（第二个面板只传默认插槽，会显示 header 无、footer 无）。
- 点击“切换 footer”后 footer 显示“父级页脚”和“传入了 footer”，第一个面板的 useSlots 检查显示 footer 有；再次点击恢复默认页脚、“没有传入 footer”和 footer 无。
- 页面输出顺序始终是 header、默认内容、footer，与 App 中 footer 模板写在最前面的源码顺序无关。
- 插槽内容带浅黄底色（由 PanelCard 的 `:slotted(.slot-highlight)` 命中），header 中的“插槽练习”还带下划线和加粗（由父级 App 的 scoped 样式命中）。

## 理解题

做完后在 [理解题.md](理解题.md) 中用文字回答下面的问题；验收时会检查你的回答。

## 你可以先看

- 题目目录里的 `知识索引.md`，先背下本节的核心结论。
- `src/` 中的 `TODO` 注释和对应知识卡的正文。
