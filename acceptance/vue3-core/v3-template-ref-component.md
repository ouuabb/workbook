# 验收单：v3-template-ref-component

- 练习：`vue3-core/stages/06-template-ref/47-v3-template-ref-component`
- 知识卡：VUE3-6.1.3 模板 ref 获取组件实例
- 验收版本：1

## 必过项

- [B1] 点击“让子组件输入框聚焦”后，子组件内部的输入框获得焦点。
- [B2] 父组件首次点击按钮即可生效，子组件输入框的聚焦来自 `focus()` 方法调用。
- [C1] 在 `src/components/FieldBox.vue` 中只用 `defineExpose` 暴露 `focus`；在 `src/App.vue` 的 TODO 中通过 `fieldRef.value?.focus()` 调用；不直接查询DOM，不改 `FieldBox.vue` 的模板与内部 `focus` 实现。

## 理解题

- [U1] 为什么写在组件标签上的 `ref` 得到的是子组件实例，而不是子组件根元素 DOM？
  - 关键点：写在普通元素上的模板 ref 才指向 DOM 元素；写在组件标签上时 Vue 绑定的是组件公开实例，父组件通过它的暴露成员协作。
- [U2] 为什么子组件必须用 `defineExpose` 暴露 `focus`，父组件才能调用？
  - 关键点：`<script setup>` 组件默认对外封闭，内部成员不会自动挂到公开实例上；`defineExpose` 明确声明哪些成员可被父组件访问。

## 不检查

- 页面布局、配色、字体、输入框和按钮样式。
- 练习没有要求的额外暴露字段或子组件其他内部方法。
