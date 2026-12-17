# computed 是什么

对应线上知识卡：[VUE2-3.1 computed 是什么](https://cordis.234.wiki/cards/2820bc10-46bd-4e58-879d-6cb000dde9b6)

## 目标

用 `computed` 声明由 `history` 推导的总数、成功率与最近一条请求，模板里像属性一样访问。

## 涉及文件

- `src/App.vue`
- `src/main.js`
- `index.html`

## 运行

在仓库根目录执行：

```bash
npm install --prefix tracks/vue2-core
npm run ex -- vue2-core vue2-computed-basics
```

只想换端口时加 `--port 5174`。

## 任务

1. 实现 `totalRequests`：返回 `this.history.length`。
2. 实现 `successRate`：空数组返回 `0`，否则返回 `status >= 200 && status < 300` 占比的整数百分比 `Math.round(...)`。
3. 实现 `latestRequest`：返回 `this.history[0] || null`。

## 自检

- 初始有 2 条记录（一条 200、一条 500），总数显示 `2`，成功率显示 `50`，最近一条显示 `/api/users`。
- 点击“追加成功请求”后，总数与成功率立即变化，最近一条变成新加的 `/api/users/3`。
- 成功率里的分母不是 0 时页面上不出现 `NaN`。

## 理解题

做完后用文字回答下面的问题，不需要写进代码；验收时会检查你的回答。

- [U1] `computed` 中的 `totalRequests`、`successRate` 与直接写在 `data` 里的值有什么本质区别？
- [U2] 计算成功率时为什么要先判断 `history` 是否为空？
- [U3] 为什么 `latestRequest` 用 `this.history[0] || null`，而不是在新增时手动记录“最新一条”？

## 你可以先看

- `src/App.vue` 中的 `TODO` 注释。
- 对应知识卡的“最小示例”和“边界与常见错误”部分。
