# 作用域插槽

对应线上知识卡：[VUE3-8.1.3 作用域插槽](https://cordis.234.wiki/cards/a0a385ec-06ab-47f2-ba61-8890044a2d10)

## 目标

子组件通过作用域插槽把内部状态传给父级插槽内容，父组件用解构写法渲染，并观察子组件状态变化后父级文案同步更新。

## 运行

在仓库根目录执行：

```bash
npm install --prefix tracks/vue3-core
npm run ex -- vue3-core v3-scoped-slots
```

只想换端口时加 `--port 5174`。

## 任务

1. 在 `ResultPanel.vue` 中把占位的 meta 文案替换为 `<slot name="meta" :duration="duration" :size="size" />`。
2. 父组件已经用 `<template #meta="{ duration, size }">` 渲染耗时与大小。
3. 点击子组件的“重新计算”，观察 duration、size 变化后父级文案同步更新。

## 自检

- 完成插槽后，卡片里显示父组件渲染的“耗时 xx ms，大小 xx KB”。
- 点击“重新计算”后，父级渲染的耗时与大小同步变化。

## 理解题

做完后用文字回答下面的问题，不需要写进代码；验收时会检查你的回答。

- [U1] 为什么父组件能在插槽内容里拿到子组件内部的 `duration` 和 `size`？
- [U2] 作用域插槽与普通插槽的数据来源有什么不同？

## 你可以先看

- `src/components/ResultPanel.vue` 中的占位文案和 `TODO`。
- `src/App.vue` 中 `<template #meta="{ duration, size }">` 的解构写法。
