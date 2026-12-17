# computed 的缓存机制

对应线上知识卡：[VUE2-3.2 computed 的缓存机制](https://cordis.234.wiki/cards/c5a3c2c2-aafc-44ad-905e-7e00395b8525)

## 目标

做一个带执行计数的 `formattedBody` computed，通过点击按钮观察“只重渲染不重算 / 依赖变才重算”。

## 涉及文件

- `src/App.vue`
- `src/main.js`
- `index.html`

## 运行

在仓库根目录执行：

```bash
npm install --prefix tracks/vue2-core
npm run ex -- vue2-core vue2-computed-cache
```

只想换端口时加 `--port 5174`。

## 任务

1. 实现 `formattedBody`：若 `contentType` 含 `json` 则 `JSON.stringify(JSON.parse(this.body), null, 2)`（解析失败返回 `this.body`），否则返回 `this.body`；开头显式读一下 `this.refreshToken`，每次执行时 `runs += 1`。
2. 实现 `bodyLength`：返回 `this.formattedBody.length`。
3. 依次点击“只重渲染”和“刷新”按钮，观察页面上的执行次数。

## 自检

- 首次打开页面，`formattedBody` 执行次数为 `1`。
- 点击“只重渲染（不改数据）”后，重渲染计数增加，但 `formattedBody` 执行次数保持不变。
- 把 body 改成另一段 JSON，或点击“刷新”按钮后，执行次数才加 1。

## 理解题

做完后用文字回答下面的问题，不需要写进代码；验收时会检查你的回答。

- [U1] 为什么点击“只重渲染”让组件重新渲染了，`formattedBody` 却不会重新执行？
- [U2] 为什么 `formattedBody` 开头要显式读取 `this.refreshToken`？
- [U3] 为什么 `JSON.parse` 要放在 `try/catch` 里，解析失败要返回 `this.body`？

## 你可以先看

- `src/App.vue` 中的 `TODO` 注释。
- 对应知识卡的“最小示例”和“边界与常见错误”部分。
