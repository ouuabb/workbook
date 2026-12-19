# 验收单：v3-template-ref-dom-api

- 练习：`vue3-core/stages/06-template-ref/46-v3-template-ref-dom-api`
- 知识卡：VUE3-6.1.2 模板 ref 获取 DOM
- 验收版本：1

## 必过项

- [B1] 每点击一次“追加一行并滚到底部”，列表新增一行并自动滚动到底部，最新内容可见。
- [B2] 页面显示的 scrollHeight 随追加行数增加而变化，不再是“尚未读取布局”。
- [C1] 只在 `src/App.vue` 的 `grow()` TODO 中实现：先向 `rows` 追加一行，再 `await nextTick()`，之后读取 `listEl.value.scrollHeight` 写入 `heightText`，并把 `listEl.value.scrollTop` 设为该高度；不改模板 ref 与初始 rows。

## 理解题

- [U1] 为什么向 `rows` 追加一行后必须等 `await nextTick()` 才能读到新行对应的 `scrollHeight`？
  - 关键点：响应式数据变化后 DOM 更新是异步批量的；`nextTick` 等到本轮 DOM 更新完成，此时新节点已进入布局才能读到正确高度。
- [U2] 如果不等 `nextTick` 就直接读取 `listEl.value.scrollHeight` 和设置 `scrollTop`，会看到什么？
  - 关键点：读到的是更新前 DOM 的高度；滚动位置或显示高度与新行数不一致，最新行可能未滚入视野。

## 不检查

- 页面布局、配色、字体和列表样式。
- 练习没有要求的平滑滚动、性能优化或额外读数指标。
