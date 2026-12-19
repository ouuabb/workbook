# 验收单：v3-named-slots

- 练习：`vue3-core/stages/08-slots/69-v3-named-slots`
- 知识卡：VUE3-8.1.2 具名插槽
- 验收版本：1

## 必过项

- [B1] `showHeader` 为真时，header 区域显示父组件的“自定义标题”与说明，默认内容显示在 header 与 footer 之间，footer 显示“这是父组件传入的 footer。”。
- [B2] 点击“切换 header”让 `showHeader` 为假后，header 区域显示子组件提供的后备标题与副标题，而不是空白。
- [C1] 在 `src/components/PanelBox.vue` 中补上 `<slot name="header">`（含标题与副标题后备内容）、默认 `<slot />`、`<slot name="footer">`（含后备文案）；不改 `src/App.vue` 中 `#header`、默认内容与 `#footer` 的传法。

## 理解题

- [U1] 父组件里的 `<template #header>` 是如何对应到子组件插槽出口的？
  - 关键点：`#header` 是 `v-slot:header` 的简写，向子组件名为 `header` 的插槽提供内容；子组件用 `<slot name="header">` 接收。
- [U2] 父组件中没有用具名 `template` 包裹的内容会渲染到哪个出口？
  - 关键点：渲染到子组件不带名字的默认 `<slot />`；具名插槽只接收对应名字的内容。

## 不检查

- 页面布局、配色、字体、卡片和按钮样式。
- 练习没有要求的动态插槽名、作用域参数或额外具名插槽。
