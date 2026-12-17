# 单文件组件的三块

对应线上知识卡：[VUE3-10.2.1 单文件组件的三块](https://cordis.234.wiki/cards/cbe20a73-4e79-4a98-b6a6-2bf4cb40df51)

## 目标

补全 `src/StatLabel.vue` 的 `<script setup>`、`<template>` 和 `<style scoped>` 三块，并用 `defineProps` 与 `computed` 渲染父组件传入的数据。

## 运行

在仓库根目录执行：

```bash
npm install --prefix tracks/vue3-core
npm run ex -- vue3-core v3-sfc-three-blocks
```

只想换端口时加 `--port 5174`。

## 任务

1. 在 `src/StatLabel.vue` 中用 `defineProps` 声明 `label`（String，必填）与 `count`（Number，默认 `0`），不要从 `vue` 导入 `defineProps`。
2. 用 `computed` 计算 `tone`：`count > 0` 时为 `is-up`，否则为 `is-zero`。
3. 模板显示 `label：count`，并把 `tone` 绑定到 `class`。
4. 在文件末尾添加 `<style scoped>`，让 `.is-up` 为绿色、`.is-zero` 为灰色。
5. 不修改 `src/App.vue`，也不要在 `<script setup>` 里写 `return`。

## 自检

- 页面初始显示 `请求数：1`，数字为绿色。
- 点击“加 1”后数字随父组件 `count` 增长，始终为绿色。
- `src/StatLabel.vue` 有三块结构，`script setup` 中没有 `return`，`defineProps` 没有 import。
- 检查元素，`<p class="stat-badge is-up">` 上带有本组件的 `data-v-*` 属性。

## 理解题

做完后用文字回答下面的问题，不需要写进代码；验收时会检查你的回答。

- [U1] 为什么 `<script setup>` 中不能写 `return`，也不应该从 `vue` 导入 `defineProps`？
- [U2] 为什么加上 `<style scoped>` 后只有本组件的 `.is-up`/`.is-zero` 生效，元素上还出现 `data-v-*`？

## 你可以先看

- `src/StatLabel.vue` 的 `TODO` 注释和 `src/App.vue`。
- 对应知识卡的“最小示例”和“边界与常见错误”部分。
