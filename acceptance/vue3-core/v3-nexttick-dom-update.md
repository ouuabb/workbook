# 验收单：v3-nexttick-dom-update

- 练习：`vue3-core/stages/06-template-ref/49-v3-nexttick-dom-update`
- 知识卡：VUE3-6.1.5 nextTick 是什么
- 验收版本：1

## 必过项

- [B1] 点击“追加一行并聚焦”后，“立刻读取”的行数总比“nextTick 后”的行数少 1。
- [B2] 每次追加后，最新一行的输入框获得焦点。
- [C1] 只在 `src/App.vue` 的 `addRow()` TODO 中实现：向 `rows` 追加一行（id 用 `nextId++`），在 `await nextTick()` 前后分别读取 `listEl.value?.children.length` 写入 `immediate` 与 `afterTick`，等待后用 `lastInput.value?.focus()` 聚焦；不修改 `setLastInput` 和模板中的函数 ref。

## 理解题

- [U1] 为什么追加数据后立刻读取 `listEl.value.children.length` 还是旧值，等 `nextTick` 后才多 1？
  - 关键点：修改响应式数据只把重渲染排入异步队列，DOM 不会同步更新；`nextTick` 等到本轮 DOM 更新完成，新行才出现在真实 DOM 中。
- [U2] 为什么聚焦最新一行的输入框也必须等到 `nextTick` 之后？
  - 关键点：新行输入框在 DOM 更新后才挂载，函数 ref 也在此时才记录到 `lastInput`；提前调用时 `lastInput` 还是旧节点或 `null`。

## 不检查

- 页面布局、配色、字体、输入框和按钮样式。
- 练习没有要求的额外聚焦行为或输入内容校验。
