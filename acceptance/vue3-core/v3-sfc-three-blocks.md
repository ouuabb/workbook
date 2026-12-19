# 验收单：v3-sfc-three-blocks

- 练习：`vue3-core/stages/10-template-and-sfc/78-v3-sfc-three-blocks`
- 知识卡：VUE3-10.2.1 单文件组件的三块
- 验收版本：1

## 必过项

- [B1] 页面初始显示“请求数：1”，数字为绿色（带 `is-up` 类）。
- [B2] 点击“加 1”后显示的数字随父组件 `count` 增长，仍为绿色。
- [B3] `src/StatLabel.vue` 具备 `<script setup>`、`<template>`、`<style scoped>` 三块；`<script setup>` 中没有 `return`，`defineProps` 未从 `vue` 导入；渲染出的 `<p class="stat-badge is-up">` 带本组件的 `data-v-*` 属性。
- [C1] 只在 `src/StatLabel.vue` 中补全：用 `defineProps` 声明 `label`（必填 String）与 `count`（Number，默认 0），用 `computed` 计算 `tone`（`count > 0 ? 'is-up' : 'is-zero'`），模板显示 `label：count` 并绑定 `tone` 到 `class`，末尾用 `<style scoped>` 让 `.is-up` 为绿色、`.is-zero` 为灰色；不改 `src/App.vue`。

## 理解题

- [U1] 为什么 `<script setup>` 中不能写 `return`，也不应该从 `vue` 导入 `defineProps`？
  - 关键点：`<script setup>` 顶层绑定自动暴露给模板，不需要也禁止用 `return` 组织导出；`defineProps` 是编译器宏，直接在 script setup 使用，无需 import。
- [U2] 为什么加上 `<style scoped>` 后只有本组件的 `.is-up`/`.is-zero` 生效，元素上还出现 `data-v-*`？
  - 关键点：scoped 样式编译时把组件唯一属性选择器加到规则上；元素渲染时带对应 `data-v-*`，其他组件同名类不会命中。

## 不检查

- 页面布局、字体、间距和具体绿色/灰色的色值。
- 练习没有要求的额外 props、样式类或组件拆分。
