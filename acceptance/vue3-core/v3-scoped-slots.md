# 验收单：v3-scoped-slots

- 练习：`vue3-core/stages/08-slots/70-v3-scoped-slots`
- 知识卡：VUE3-8.1.3 作用域插槽
- 验收版本：1

## 必过项

- [B1] 完成插槽后，卡片内显示父组件渲染的“耗时 120 ms，大小 48 KB”（初始值）。
- [B2] 点击子组件“重新计算”后，父级渲染的耗时与大小同步变为新的随机值。
- [C1] 在 `src/components/ResultPanel.vue` 中把 meta 占位文案替换为 `<slot name="meta" :duration="duration" :size="size" />`；不改 `duration`/`size` 的初始化、`recompute` 逻辑及 `src/App.vue` 中 `#meta="{ duration, size }"` 的模板。

## 理解题

- [U1] 为什么父组件能在插槽内容里拿到子组件内部的 `duration` 和 `size`？
  - 关键点：作用域插槽把子组件数据作为 slot props 绑定在 `<slot>` 上，父组件在插槽作用域内解构并使用这些值。
- [U2] 作用域插槽与普通插槽的数据来源有什么不同？
  - 关键点：普通插槽内容使用父组件作用域的数据；作用域插槽通过插槽属性把子组件内部数据暴露给父级内容使用。

## 不检查

- 页面布局、配色、字体、卡片和按钮样式。
- 练习没有要求的随机数范围精确值（只要求点击后读数变化）。
