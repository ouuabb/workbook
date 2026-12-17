# hooks 的清理责任

对应线上知识卡：[VUE3-9.1.3 hooks 的清理责任](https://cordis.234.wiki/cards/448b2173-c6ca-4950-8d4a-366a88414745)

## 目标

在 `src/useNotices.js` 里用 `timers` Map 管理每条提示的定时器，让提示 3 秒后自动消失，并在组件卸载时由 hook 自己清理。

## 运行

在仓库根目录执行：

```bash
npm install --prefix tracks/vue3-core
npm run ex -- vue3-core v3-composable-cleanup
```

只想换端口时加 `--port 5174`。

## 任务

1. 在 `useNotices()` 内创建 `timers = new Map()`，以提示 id 为键记录定时器。
2. `push(text)` 入队后登记 `setTimeout(() => dismiss(id), 3000)`，并把定时器放进 `timers`。
3. `dismiss(id)` 先 `clearTimeout` 并从 `timers` 删除，再从 `items` 移除该提示。
4. `clear()` 遍历清除所有定时器、清空 `timers` 与 `items`，并保持可重复调用。
5. 保持 `onUnmounted(clear)`，不要改 `src/NoticeBoard.vue` 和 `src/App.vue` 的逻辑。

## 自检

- 点击“发一条提示”后列表出现新提示，约 3 秒后自动消失。
- 点击单条提示的“关闭”会立即消失，不等 3 秒。
- 点击“全部清掉”后列表清空，之后不会再有旧定时器把内容改乱。
- 隐藏面板后等待超过 3 秒再显示，没有残留提示或旧定时器副作用。

## 理解题

做完后用文字回答下面的问题，不需要写进代码；验收时会检查你的回答。

- [U1] 为什么 `dismiss` 必须同时 `clearTimeout` 并删除 Map 记录，再移出 items？
- [U2] 为什么 `clear` 必须遍历清除定时器并清空 Map，并且需要可重复调用？

## 你可以先看

- `src/useNotices.js` 的 `TODO` 注释。
- 对应知识卡的“最小示例”和“边界与常见错误”部分。
