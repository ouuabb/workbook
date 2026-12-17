# watch 的 immediate 与初始化时序

对应线上知识卡：[VUE2-3.9 watch 的 immediate 与初始化时序](https://cordis.234.wiki/cards/2ab284a0-d974-4a0d-ae12-d941d2f7734f)

## 目标

把 `configuredTheme` 的 watcher 改成 `immediate: true`，从事件日志里观察回调早于 `created` / `mounted` 执行、`oldValue` 为 `undefined`、`$refs` 尚未就绪。

## 涉及文件

- `src/App.vue`
- `src/main.js`
- `index.html`

## 运行

在仓库根目录执行：

```bash
npm install --prefix tracks/vue2-core
npm run ex -- vue2-core vue2-watch-immediate
```

只想换端口时加 `--port 5174`。

## 任务

1. 把 `configuredTheme` 的 watch 改成对象写法 `{ handler(value, oldValue) { ... }, immediate: true }`。
2. 在 handler 里：`this.localTheme = value`，并往 `this.events` push `'watch：value=' + value + '，oldValue=' + oldValue + '，$refs 就绪=' + !!this.$refs.themeSelect`。
3. 刷新页面后观察 `events` 的顺序，确认 watch 回调排在 `created` 与 `mounted` 之前。

## 自检

- 首次加载时 `events` 里 `watch：...` 出现在 `created` 之前，且 `mounted` 排在最后。
- 首次 watch 日志里 `oldValue=undefined`，`$refs 就绪=false`。
- 点击“切换 store 主题”后 `localTheme` 与下拉框同步变化，并新增一条 `oldValue=light/dark` 的日志。

## 理解题

做完后用文字回答下面的问题，不需要写进代码；验收时会检查你的回答。

- [U1] `immediate: true` 让 watcher 发生了什么变化？
- [U2] 为什么首次 watch 回调里 `this.$refs.themeSelect` 还没有就绪？
- [U3] `watch` 日志排在 `created` 之前、`mounted` 排在最后，说明了 Vue 2 的什么初始化时序？

## 你可以先看

- `src/App.vue` 中的 `TODO` 注释。
- 对应知识卡的“最小示例”和“边界与常见错误”部分。
