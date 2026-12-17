# watch 的新旧值、异步与批处理

对应线上知识卡：[VUE2-3.10 watch 的新旧值、异步与批处理](https://cordis.234.wiki/cards/a3523555-4797-48c9-afc3-88b2e218df0e)

## 目标

用 `handler(next, previous)` 记录新旧值，验证同一轮连续赋值只触发一次 watch，并对比回调内读 DOM 与 `$nextTick` 后读 DOM。

## 涉及文件

- `src/App.vue`
- `src/main.js`
- `index.html`

## 运行

在仓库根目录执行：

```bash
npm install --prefix tracks/vue2-core
npm run ex -- vue2-core vue2-watch-old-new-async
```

只想换端口时加 `--port 5174`。

## 任务

1. 实现 `watch.timeout(next, previous)`：先 `this.preview = next`，再 push `previous + ' → ' + next` 到 `this.changes`；立即把 `#preview-text` 的 `textContent` 存到 `this.domInWatch`，并在 `this.$nextTick` 里再读一次存到 `this.domAfterTick`。
2. 实现 `applyPreset()`：同一轮里连续赋值 `this.timeout = 25000`、`this.timeout = 26000`，观察 `changes` 只多一条且新值是 `26000`。
3. 在输入框手动输入 `1000`，观察 `changes` 记录的新旧值。

## 自检

- 点击“应用预设（同轮赋两次值）”后，`changes` 只增加 1 条，内容为 `25000 → 26000`（或当前旧值 → 26000）。
- `domInWatch` 显示的是上一次的旧文本，`domAfterTick` 显示的是更新后的新文本。
- 手动输入 `1000` 后 `preview` 变为 `1000`，`changes` 出现 `26000 → 1000`。

## 理解题

做完后用文字回答下面的问题，不需要写进代码；验收时会检查你的回答。

- [U1] 为什么 `applyPreset` 同一轮连续赋值 `25000` 和 `26000`，watch 回调却只触发一次且新值是 `26000`？
- [U2] 为什么 watch 回调里立即读取 `#preview-text` 的 `textContent` 得到旧文本，而 `$nextTick` 里读到新文本？
- [U3] watch 回调的 `previous` 与 `next` 在 `applyPreset` 中分别是什么？

## 你可以先看

- `src/App.vue` 中的 `TODO` 注释。
- 对应知识卡的“最小示例”和“边界与常见错误”部分。
