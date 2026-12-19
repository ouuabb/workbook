# 验收单：v3-define-props-types

- 练习：`vue3-core/stages/07-component-communication/52-v3-define-props-types`
- 知识卡：VUE3-7.1.3 defineProps 的类型声明
- 验收版本：1

## 必过项

- [B1] 完整传参的实例显示 title“完整传参”、tone“accent”和两行 rows（“第一行”“第二行”）。
- [B2] 只传 title 的实例显示 title“只传标题”、tone 为 `default`、rows 为空（显示“rows 为空。”），且不报错。
- [C1] `src/components/TypedPanel.vue` 使用 `<script setup lang="ts">`，声明 `interface Props`（`title: string`、`tone?: string`、`rows?: string[]`），用 `defineProps<Props>()` 配合 `withDefaults` 为 `tone` 提供 `'default'`、为 `rows` 提供 `() => []`；不改 `src/App.vue` 的两个实例。

## 理解题

- [U1] `Props` 类型里 `rows` 已经是可选的，为什么运行时仍然需要 `withDefaults` 提供默认值？
  - 关键点：类型声明只在编译期检查，不生成运行时默认值；未传的可选 prop 运行时仍是 `undefined`，需要 `withDefaults` 才能真正给默认值。
- [U2] 如果把 `withDefaults` 中 `tone` 的默认值删掉，模板里为什么需要兼容 `undefined`？
  - 关键点：未传 tone 时 props.tone 为 undefined；模板直接渲染或读取前需要回退处理，否则显示空白或不符合预期。

## 不检查

- 页面布局、配色、字体、列表和按钮样式。
- TypeScript 编译器细节、额外类型工具或更复杂类型定义。
