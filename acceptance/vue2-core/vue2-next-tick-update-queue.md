# 验收单：vue2-next-tick-update-queue

- 练习：`vue2-core/stages/05-lifecycle/38-vue2-next-tick-update-queue`
- 知识卡：VUE2-5.7 $nextTick 与更新队列
- 验收版本：1

## 必过项

- [B1] 点击“显示并测量”后页面出现高 120px 的结果盒子并显示较长的 `result` 文本；`beforeHeight` 显示 0，`afterHeight` 大于 0（约 120）。
- [B2] 点击“显示并测量”后，搜索输入框自动获得焦点（`document.activeElement` 为该输入框）。
- [B3] 点击“隐藏结果”后结果盒子消失；再次点击“显示并测量”仍能得到正确的 `beforeHeight`、`afterHeight` 并聚焦输入框。
- [C1] 只在 `src/App.vue` 的 `showAndMeasure` TODO 内实现：先设置 `result` 与 `showResult = true`，记录 await 前的 `beforeHeight`，`await this.$nextTick()` 后再读取 `this.$refs.resultBox.offsetHeight` 并调用 `this.$refs.search.focus()`；不改模板和 `main.js`。

## 理解题

- [U1] 为什么 `beforeHeight` 是 0 或旧值，而 `await this.$nextTick()` 之后的 `afterHeight` 才是新高度？
  - 关键点：Vue 的响应式更新是异步批量的，修改 `showResult` 后 DOM 不会立刻更新；更新前的 `resultBox` 还不存在或仍是旧 DOM；`$nextTick` 回调在本轮更新队列执行、DOM 补丁完成后触发，此时才能读到新元素高度。
- [U2] 如果去掉 `await this.$nextTick()` 直接读取 `this.$refs.resultBox.offsetHeight`，会发生什么？
  - 关键点：此时 `showResult` 已经设为 true，但 DOM 尚未渲染，`this.$refs.resultBox` 为 `undefined`，直接读取 `offsetHeight` 会抛错；即使元素已存在也可能读到旧尺寸。

## 不检查

- 页面布局、配色、字体和按钮样式。
- `result` 文本的具体长度和内容，只要求足够撑出高度。
- 隐藏结果后的其余交互细节。
