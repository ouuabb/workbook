# 验收单：v3-define-expose-boundary

- 练习：`vue3-core/stages/06-template-ref/48-v3-define-expose-boundary`
- 知识卡：VUE3-6.1.4 defineExpose 与组件封装边界
- 验收版本：1

## 必过项

- [B1] 点击“聚焦”后，子组件内部的输入框获得焦点。
- [B2] 点击“清空”后，子组件输入框内容变为空，内部状态 `text` 被清空。
- [B3] 点击“读取内部状态”后，页面读取结果显示 `undefined`，不是“内部草稿”。
- [C1] 在 `src/components/ExposePanel.vue` 中只用 `defineExpose` 暴露 `focus` 与 `clear`，不暴露 `text`；在 `src/App.vue` 的 TODO 中分别调用 `panelRef.value?.focus()` 与 `panelRef.value?.clear()`，不改模板里 `panelRef.value?.text` 的读取方式。

## 理解题

- [U1] 为什么只暴露 `focus` 和 `clear`、不暴露 `text`，能体现组件封装边界？
  - 关键点：父组件只能通过子组件公开的方法协作，内部状态由子组件自己维护；修改路径受控，减少耦合和任意外部改写。
- [U2] 为什么读取 `panelRef.value?.text` 得到的是 `undefined`？
  - 关键点：`<script setup>` 默认不公开内部绑定；未列入 `defineExpose` 的成员不在组件公开实例上，访问结果为 `undefined`。

## 不检查

- 页面布局、配色、字体、输入框和按钮样式。
- 练习没有要求的其他暴露成员或内部状态读写接口。
