# 验收单：v3-composable-cleanup

- 练习：`vue3-core/stages/09-composables/74-v3-composable-cleanup`
- 知识卡：VUE3-9.1.3 hooks 的清理责任
- 验收版本：1

## 必过项

- [B1] 点击“发一条提示”后列表出现新提示（如“第 1 条提示”），约 3 秒后自动消失。
- [B2] 点击某条提示的“关闭”后该提示立即消失，不必等 3 秒，之后原定时器不会再产生副作用。
- [B3] 点击“全部清掉”后列表清空；隐藏面板超过 3 秒再显示，没有残留提示，旧定时器不会把内容改乱。
- [C1] 在 `src/useNotices.js` 的 `useNotices()` 内创建 `timers = new Map()`：`push(text)` 入队后登记 `setTimeout(() => dismiss(id), 3000)` 到 Map；`dismiss(id)` 先 `clearTimeout` 并从 Map 删除再移出 items；`clear()` 遍历清除所有定时器、清空 Map 与 items，并可重复调用；保持 `onUnmounted(clear)`。不改 `src/NoticeBoard.vue` 和 `src/App.vue` 的逻辑。

## 理解题

- [U1] 为什么 `dismiss` 必须同时 `clearTimeout` 并删除 Map 记录，再移出 items？
  - 关键点：手动关闭要取消尚未触发的定时器，否则到点后会再次操作已移除项；Map 记录用于卸载时统一清理，删除避免残留引用或重复清理。
- [U2] 为什么 `clear` 必须遍历清除定时器并清空 Map，并且需要可重复调用？
  - 关键点：卸载时不清定时器会继续触发已卸载组件的 dismiss 产生副作用与泄漏；清空后再次调用不应报错或产生残留。

## 不检查

- 页面布局、配色、字体、列表和按钮样式。
- 练习没有要求的提示队列上限、动画或持久化。
