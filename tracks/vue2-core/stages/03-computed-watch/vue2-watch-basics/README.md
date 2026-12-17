# watch 的基本用法

对应线上知识卡：[VUE2-3.6 watch 的基本用法](https://cordis.234.wiki/cards/5628d1c7-40eb-4035-8a87-f1356c3a202a)

## 目标

在 `watch` 选项里监听 `requestId` 与 `draftUrl`，再用手动 `this.$watch` 注册并用返回的函数解除监听。

## 涉及文件

- `src/App.vue`
- `src/main.js`
- `index.html`

## 运行

在仓库根目录执行：

```bash
npm install --prefix tracks/vue2-core
npm run ex -- vue2-core vue2-watch-basics
```

只想换端口时加 `--port 5174`。

## 任务

1. 实现 `watch.requestId(nextId, previousId)`：往 `this.log` push `'切换 ' + previousId + ' → ' + nextId`，并把 `this.dirty = false`。
2. 实现 `watch.draftUrl()`：把 `this.dirty` 设为 `true`。
3. 实现 `startTempWatch`：`this.stopTemp = this.$watch('draftUrl', (value) => { this.tempLog = '临时监听：' + value })`。
4. 实现 `stopTempWatch`：调用 `this.stopTemp && this.stopTemp()` 并置空。

## 自检

- 点击“切换请求”后，日志出现一条 `切换 req-1 → req-2`（再点会反向），且 `dirty` 变为 `false`。
- 在 URL 输入框里打字，`dirty` 变为 `true`。
- 启动临时监听后输入内容，`tempLog` 跟随变化；点击“停止临时监听”后继续输入，`tempLog` 不再变化。

## 理解题

做完后用文字回答下面的问题，不需要写进代码；验收时会检查你的回答。

- [U1] `watch.requestId(nextId, previousId)` 的两个参数分别是什么？日志为什么按“旧 → 新”拼接？
- [U2] `this.$watch` 的返回值是什么？为什么 `startTempWatch` 要把它保存到 `stopTemp`？
- [U3] 选项式 `watch` 与在方法里手动 `this.$watch` 各适合什么场景？

## 你可以先看

- `src/App.vue` 中的 `TODO` 注释。
- 对应知识卡的“最小示例”和“边界与常见错误”部分。
