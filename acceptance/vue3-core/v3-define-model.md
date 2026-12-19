# 验收单：v3-define-model

- 练习：`vue3-core/stages/07-component-communication/63-v3-define-model`
- 知识卡：VUE3-7.3.6 defineModel 是什么
- 验收版本：1

## 必过项

- [B1] 在“正文”输入框输入时，页面“正文：”的回显同步显示输入值。
- [B2] 在“标题”输入框输入时，页面“标题：”的回显同步显示输入值。
- [B3] 点击“重置示例”后，两处回显清空，两个输入框也清空。
- [C1] `src/components/BaseInput.vue` 使用 `defineModel()` 声明默认 model、使用 `defineModel('title')` 声明命名 model；两个输入框分别绑定这两个 model；组件中没有 `modelValue` / `title` 的手写 `defineProps` 或 `defineEmits`；`src/App.vue` 仍使用 `v-model="name"` 与 `v-model:title="title"`。

## 理解题

- [U1] `defineModel()` 默认对应子组件的哪一对 prop 与事件？
  - 关键点：`modelValue` prop 与 `update:modelValue` 事件。
- [U2] 父组件写 `v-model:title="title"` 时，子组件怎样声明对应的 model？
  - 关键点：`const title = defineModel('title')`，对应 `title` prop 与 `update:title` 事件。
- [U3] 为什么 `defineModel` 只在 `<script setup>` 顶层使用，并且不需要从 `vue` 导入？
  - 关键点：它是编译宏，由编译器在 `<script setup>` 顶层展开为 prop 和 update 事件；它不是运行时导出的 API。

## 不检查

- 页面布局、配色、字体、输入框和按钮样式。
- 没有要求的修饰符、自定义 `get/set`、表单校验或额外字段。
