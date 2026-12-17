# data 与响应式系统边界

对应线上知识卡：[VUE2-2.1 data 与响应式系统边界](https://cordis.234.wiki/cards/156373bb-4254-4aae-9a2d-370c017e5762)

## 目标

亲手触发 Vue 2 响应式的两类边界：给对象新增键、给数组下标赋值，并学会用 `this.$set` 修复。

## 涉及文件

- `src/App.vue`
- `src/main.js`
- `index.html`

## 运行

在仓库根目录执行：

```bash
npm install --prefix tracks/vue2-core
npm run ex -- vue2-core vue2-data-reactivity
```

只想换端口时加 `--port 5174`。

## 任务

1. 点击“普通赋值新增 timeout”按钮，观察 `form` 预览没有出现 `timeout`；然后用 `this.$set(this.form, 'timeout', 30000)` 实现“$set 新增 timeout”按钮并再点一次。
2. 实现 `updateFirstRequest`：用 `this.$set(this.requests, 0, { ...this.requests[0], method: 'POST' })` 修改第一项的 method。
3. 实现 `deleteTimeout`：用 `this.$delete(this.form, 'timeout')` 移除 timeout 字段并观察视图更新。

## 自检

- 点“普通赋值新增 timeout”后，`form` 预览里看不到 `timeout`（但控制台里 `form.timeout` 已有值）。
- 点“$set 新增 timeout”后，`form` 预览里立即出现 `"timeout": 30000`。
- 点“把第一项改成 POST”后，列表第一项的 method 变成 POST。
- 点“$delete 删除 timeout”后，预览里 `timeout` 消失。

## 理解题

做完后用文字回答下面的问题，不需要写进代码；验收时会检查你的回答。

- [U1] 为什么直接写 `this.form.timeout = 30000` 后，控制台能读到值但页面预览不更新？
- [U2] 为什么修改数组第一项要用 `this.$set(this.requests, 0, ...)`，而不是直接写 `this.requests[0].method = 'POST'`？
- [U3] `this.$delete` 与 JavaScript 的 `delete` 运算符在删除响应式属性时有什么区别？

## 你可以先看

- `src/App.vue` 中的 `TODO` 注释。
- 对应知识卡的“最小示例”和“边界与常见错误”部分。
