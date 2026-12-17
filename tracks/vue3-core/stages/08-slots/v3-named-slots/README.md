# 具名插槽

对应线上知识卡：[VUE3-8.1.2 具名插槽](https://cordis.234.wiki/cards/dcd28422-6357-4b81-a7cb-b8296fbd4707)

## 目标

在子组件中提供 header、默认、footer 三个插槽出口，用 template #名字 分别填充内容，并观察 header 的后备内容。

## 运行

在仓库根目录执行：

```bash
npm install --prefix tracks/vue3-core
npm run ex -- vue3-core v3-named-slots
```

只想换端口时加 `--port 5174`。

## 任务

1. 在 `PanelBox.vue` 中补上 `<slot name="header">`，并在里面放标题/副标题的后备内容。
2. 补上默认插槽 `<slot />`。
3. 补上 `<slot name="footer">`，并提供简单的后备文案。
4. 点击父组件的“切换 header”，观察自定义 header 与后备 header 的切换。

## 自检

- 父组件传入 header 时显示“自定义标题”，footer 显示传入的底部说明。
- 不传 header 时显示子组件里的后备标题与副标题，而不是空白。
- 默认内容显示在 header 与 footer 之间。

## 理解题

做完后用文字回答下面的问题，不需要写进代码；验收时会检查你的回答。

- [U1] 父组件里的 `<template #header>` 是如何对应到子组件插槽出口的？
- [U2] 父组件中没有用具名 `template` 包裹的内容会渲染到哪个出口？

## 你可以先看

- `src/components/PanelBox.vue` 的三个插槽 `TODO`。
- `src/App.vue` 中 `<template #header>`、`#footer` 和默认内容。
