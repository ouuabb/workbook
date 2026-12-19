# 验收单：v3-define-options-name

- 练习：`vue3-core/stages/01-setup/07-v3-define-options-name`
- 知识卡：VUE3-1.2.3 script setup 的组件名与 defineOptions
- 验收版本：2

## 必过项

- [B1] 页面正常渲染，按钮中显示默认插槽文字“点我”。
- [B2] Vue DevTools 中该组件的名称显示为 `BaseButton`，而不是根据文件名推断的 `ButtonBase`。
- [C1] 在 `src/ButtonBase.vue` 的 `<script setup>` 顶层调用 `defineOptions({ name: 'BaseButton' })`（不 import），不写 `export default`；不修改 `App.vue` 的 import 与模板结构，不引入额外依赖。

## 理解题

- [U1] 如果 `ButtonBase.vue` 不写 `defineOptions`，组件名默认会是什么？为什么？
  - 关键点：根据文件名 `ButtonBase.vue` 推断为 `ButtonBase`；没有 `defineOptions` 时，编译器用文件名推断组件名。
- [U2] `defineOptions` 是什么，需要从 `'vue'` 引入吗？
  - 关键点：它是 `<script setup>` 的编译器宏，可直接在顶层使用，不需要 import。

## 不检查

- 页面布局、配色、字体、按钮样式和额外装饰。
- 本练习没有要求的 `inheritAttrs`、`v-bind="$attrs"`、其他组件选项或额外依赖。
