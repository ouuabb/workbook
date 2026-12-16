# 验收单：v3-define-options-name

- 练习：`vue3-core/stages/01-setup/v3-define-options-name`
- 知识卡：VUE3-1.2.3 script setup 的组件名与 defineOptions
- 验收版本：1

## 必过项

- [B1] 页面按钮的 DOM 上能看到 `title="透传标题"` 和 `aria-label="透传按钮"`。
- [B2] Vue DevTools 中该组件的名称显示为 `BaseButton`。
- [C1] 在 `src/BaseButton.vue` 的 `<script setup>` 顶层调用 `defineOptions({ name: 'BaseButton', inheritAttrs: false })`（不 import），并在 `<button>` 上用 `v-bind="$attrs"` 透传属性；不修改 `App.vue` 中传给 `BaseButton` 的属性。

## 理解题

- [U1] 为什么声明了 `inheritAttrs: false` 后必须手动 `v-bind="$attrs"`？
  - 关键点：`inheritAttrs: false` 关闭父级属性自动落到根元素；不手动绑定 `$attrs` 时属性不会出现在任何元素上。
- [U2] `defineOptions` 是什么，需要从 `'vue'` 引入吗？
  - 关键点：它是 `<script setup>` 的编译器宏，可直接在顶层使用，不需要 import。

## 不检查

- 页面布局、配色、字体、按钮样式和额外装饰。
- 本练习没有要求的其他组件选项、emits 或额外依赖。
