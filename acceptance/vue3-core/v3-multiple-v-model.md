# 验收单：v3-multiple-v-model

- 练习：`vue3-core/stages/07-component-communication/59-v3-multiple-v-model`
- 知识卡：VUE3-7.3.2 多个 v-model 与自定义 v-model 名
- 验收版本：1

## 必过项

- [B1] 在“名”输入框输入时，父组件 firstName 的回显同步更新。
- [B2] 在“姓”输入框输入时，父组件 lastName 的回显同步更新。
- [B3] 两个输入框内容互不覆盖：修改“名”不影响“姓”的回显，修改“姓”也不影响“名”的回显。
- [C1] 在 `src/components/NameFields.vue` 中声明 `first`、`last` 两个 String prop 与 `update:first`、`update:last` 两个事件；两个输入框分别绑定对应的 prop，输入时 emit 对应的 `update:first` / `update:last`；不改 `src/App.vue` 的 `v-model:first` 与 `v-model:last`。

## 理解题

- [U1] `v-model:first="firstName"` 在子组件上对应哪个 prop 和哪个事件？
  - 关键点：对应 `first` prop 和 `update:first` 事件；`v-model:名字` 的“名字”就是 prop 名与 `update:` 后的事件名。
- [U2] 为什么两个输入框要各自 emit 不同事件，而不能共用一个 `update:modelValue`？
  - 关键点：一个组件上多个双向绑定需要按名字分别对应各自 prop 与更新事件；共用同一事件会让两个字段互相覆盖，无法独立更新。

## 不检查

- 页面布局、配色、字体、输入框样式。
- 练习没有要求的校验、格式化或额外 v-model 修饰符。
