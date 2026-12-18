# VUE3-10.2 单文件组件与 Vite 入口

- 线上知识卡：[VUE3-10.2 单文件组件与 Vite 入口](https://cordis.234.wiki/cards/fb2d2b65-321c-41b5-8463-a28c1cdfcb01)
- 练习说明：这是导航层的组块练习，按卡片里的“基本语法”和“使用边界”完成 `src/App.vue`，先让页面跑通，再对照卡片复盘。
- 运行：`npm run ex -- vue3-core v3-nav-sfc`

## 任务

1. 新建 `src/Badge.vue`，写出带 `<script setup>`、`<template>`、`<style scoped>` 三个块的组件，显示传入的 `label` prop，并给文字设置蓝色。
2. 在 `src/App.vue` 中导入并使用 `Badge`，传入 `label="导航组块"`。
3. 为了让 Badge 的 scoped 样式生效，Badge 内的 span 使用类名 `badge` 并在自己的 scoped 样式中设置颜色。

## 自检

- 页面显示 `导航组块`，文字为蓝色。
- App 与 Badge 各自拥有独立的 `<style scoped>` 代码块。

## 理解题

做完后在 [理解题.md](./理解题.md) 中用文字回答下面的问题；验收时会检查你的回答。

## 你可以先看

- 对应知识卡的“基本语法”与“使用边界”部分。
- `src/App.vue` 的 `TODO` 注释。
