# 验收单：vue2-ref-component-instance

- 练习：`vue2-core/stages/06-refs/40-vue2-ref-component-instance`
- 知识卡：VUE2-6.2 ref 获取组件实例
- 验收版本：1

## 必过项

- [B1] 点击“刷新结果”后，子组件 `ResultPanel` 中的“刷新次数”加 1，页面“最后一次操作”不再是“暂无”。
- [B2] 点击“回到顶部”后，结果区滚动条回到顶部（`scrollTop` 为 0），页面“最后一次操作”更新为对应操作文字。
- [C1] 只在 `src/App.vue` 的 `refreshPanel` 与 `scrollPanel` TODO 中，通过 `this.$refs.panel.refresh()` 和 `this.$refs.panel.scrollToTop()` 调用子组件公开方法并记录 `lastAction`；不得直接修改子组件的 `refreshCount` 等内部 data，不改 `ResultPanel.vue`。

## 理解题

- [U1] 在子组件标签上写 `ref="panel"`，父组件的 `this.$refs.panel` 拿到的是什么？能访问哪些东西？
  - 关键点：拿到的是子组件的 Vue 实例；可以调用子组件的方法、访问其 data/computed 等；但直接依赖内部结构会形成强耦合。
- [U2] 为什么父组件直接写 `this.$refs.panel.refreshCount += 1` 不如调用 `refresh()` 方法？
  - 关键点：直接改子组件内部状态绕过封装，子组件内部字段改名或逻辑变化就会破坏父组件；方法调用让子组件自己维护状态和副作用，边界更清晰、易维护。

## 不检查

- 页面布局、配色、字体、按钮和滚动区域样式。
- “最后一次操作”的具体文案，只要不是初始的“暂无”且能区分两次操作。
