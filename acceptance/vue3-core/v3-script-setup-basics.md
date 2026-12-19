# 验收单：v3-script-setup-basics

- 练习：`vue3-core/stages/01-setup/05-v3-script-setup-basics`
- 知识卡：VUE3-1.2.1 script setup 是什么
- 验收版本：1

## 必过项

- [B1] 页面初始显示 `count：0`，点击“加 1”后数字递增。
- [B2] `src/App.vue` 的 `<script setup>` 中没有 `export default`、没有 `setup()`、没有 `return`，页面仍能正常渲染和交互。
- [C1] 在 `<script setup>` 顶层从 `'vue'` 引入 `ref`，创建 `count = ref(0)`，在顶层实现 `increment` 使 `count.value` 加 1，不引入额外依赖，不改 `src/main.js` 与模板结构。

## 理解题

- [U1] 为什么顶层声明的 `count` 和 `increment` 可以直接在模板里使用？
  - 关键点：`<script setup>` 编译为组件的 `setup()`，顶层绑定会被编译器自动暴露给模板，无需手写 `return`。
- [U2] `<script setup>` 最终还需要写 `return` 吗？它的本质是什么？
  - 关键点：不需要写 `return`；它是普通 `setup()` 的编译期语法糖，编译器自动生成暴露逻辑。

## 不检查

- 页面布局、配色、字体、按钮样式和额外装饰。
- 本练习没有要求的 `defineOptions`、其他宏或组件拆分。
