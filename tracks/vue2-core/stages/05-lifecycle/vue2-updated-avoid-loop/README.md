# VUE2-5.3 updated 与避免更新循环

对应线上知识卡：[VUE2-5.3 updated 与避免更新循环](https://cordis.234.wiki/cards/3e9f1b22-ec83-4173-b780-083821b68e10)

## 目标

在 updated 里根据数据变化滚到底部，并用标记位避免“在 updated 里改状态 → 再次更新”的循环。

## 运行

在仓库根目录执行：

```bash
npm install --prefix tracks/vue2-core
npm run ex -- vue2-core vue2-updated-avoid-loop
```

只想换端口时加 `--port 5174`。首次运行前先安装一次依赖。

## 任务

1. 在 `ResultPanel.vue` 的 `updated` 中实现：当 `result` 有内容且 `autoScrolled` 为 false 时，调用 `scrollToBottom()`，然后把 `autoScrolled` 设为 true。
2. 运行后点击“追加多行”，确认结果面板自动滚动到底部，且控制台没有无限更新。
3. 查看 `watch.result`，理解为什么它要把 `autoScrolled` 重置为 false。
4. 把 `updated` 中的标记位去掉再试一次（注意不要保存），观察“Maximum recursive updates”或明显卡顿后再恢复。

## 自检

- 每次追加多行后，结果面板都滚动到最底部。
- 控制台没有 Vue 的无限更新警告。
- 清空结果时不会报错，`scrollTop` 操作有存在性判断。

## 理解题

做完后用文字回答下面的问题，不需要写进代码；验收时会检查你的回答。

- [U1] 为什么 `updated` 中修改 `autoScrolled` 后，还要在 `watch.result` 里把它重置为 `false`？
- [U2] 为什么自动滚动逻辑放在 `updated` 而不是 `watch.result` 回调里？

## 你可以先看

- `src/App.vue`
- `src/ResultPanel.vue`
