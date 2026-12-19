# 验收单：v3-nav-sfc

- 练习：`vue3-nav/stages/10-template-and-sfc/18-v3-nav-sfc`
- 知识卡：VUE3-10.2 单文件组件与 Vite 入口
- 验收版本：1

## 必过项

- [B1] 页面显示 `导航组块` 且文字为蓝色。
- [B2] `Badge.vue` 包含 `<script setup>`、`<template>` 与 `<style scoped>` 三个块。
- [C1] `App.vue` 导入并注册 `Badge`，通过 prop 传入 `label`。

## 理解题

- [U1] Vite 项目从打开页面到显示根组件的入口链是什么？
  - 关键点：`index.html` 的 `#app` 挂载点加载 `/src/main.js`，`main.js` 调用 `createApp(App).mount("#app")`，`App.vue` 成为根组件。
- [U2] `<style scoped>` 如何把样式限定在当前组件？
  - 关键点：编译器给模板元素添加唯一 scope 属性并改写选择器；子组件根元素同时接收父组件的 scope 属性。

## 不检查

- 页面布局、配色细节、字体和额外装饰。
- 本练习没有要求的路由、组件拆分或额外依赖。
