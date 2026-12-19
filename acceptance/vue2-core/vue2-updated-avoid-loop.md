# 验收单：vue2-updated-avoid-loop

- 练习：`vue2-core/stages/05-lifecycle/34-vue2-updated-avoid-loop`
- 知识卡：VUE2-5.3 updated 与避免更新循环
- 验收版本：1

## 必过项

- [B1] 每次点击“追加多行”后，结果面板自动滚动到底部；连续追加多次每次都生效。
- [B2] 点击“清空”后显示“暂无日志”且不报错；整个过程控制台没有 Vue 的无限更新警告（如 `Maximum recursive updates`），页面不卡死。
- [C1] 只在 `src/ResultPanel.vue` 的 `updated` TODO 内实现：当 `result` 有内容且 `autoScrolled` 为 `false` 时调用 `scrollToBottom()` 再把 `autoScrolled` 置为 `true`；保留 `watch.result` 对 `autoScrolled` 的重置，不改 `App.vue`。

## 理解题

- [U1] 为什么 `updated` 中修改 `autoScrolled` 后，还要在 `watch.result` 里把它重置为 `false`？
  - 关键点：`updated` 中修改响应式状态会再次触发更新，标记位用于避免重复滚动或循环更新；新结果到来时需要重新允许自动滚动，所以 `watch.result` 在 `result` 变化时把标记重置。
- [U2] 为什么自动滚动逻辑放在 `updated` 而不是 `watch.result` 回调里？
  - 关键点：`watch` 回调触发时 DOM 还没完成更新，此时读取的滚动高度是旧的；`updated` 在 DOM 补丁完成后触发，`scrollHeight` 才是新内容的高度，此时设置 `scrollTop` 才能滚到底部。

## 不检查

- 页面布局、配色、字体和面板样式。
- 日志行文本内容、追加数量，以及临时去掉标记位复现告警的调试过程。
