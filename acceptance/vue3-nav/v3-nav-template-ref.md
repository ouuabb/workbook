# 验收单：v3-nav-template-ref

- 练习：`vue3-nav/stages/06-template-ref/10-v3-nav-template-ref`
- 知识卡：VUE3-6.1 模板 ref：拿到 DOM 和组件实例
- 验收版本：1

## 必过项

- [B1] 页面加载后输入框获得焦点。
- [B2] 输入 `hello` 后页面显示 `5`。
- [B3] 点击“聚焦”按钮后输入框重新获得焦点。
- [C1] 使用 `ref(null)` 与模板 `ref="inputEl"` 绑定，在 `onMounted` 后访问 `.value`。

## 理解题

- [U1] 模板 ref 在组件挂载前的值是什么？为什么要在 `onMounted` 之后访问？
  - 关键点：挂载前为 `null`；`onMounted` 时元素已插入 DOM，`.value` 才指向真实元素。
- [U2] `<script setup>` 组件通过模板 ref 能访问哪些成员？
  - 关键点：默认只能访问 `defineExpose` 显式暴露的成员，内部绑定保持封装。

## 不检查

- 页面布局、配色细节、字体和额外装饰。
- 本练习没有要求的路由、组件拆分或额外依赖。
