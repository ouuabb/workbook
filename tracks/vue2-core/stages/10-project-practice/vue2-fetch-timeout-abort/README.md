# fetch、超时与 AbortController

对应线上知识卡：[VUE2-10.2 fetch、超时与 AbortController](https://cordis.234.wiki/cards/f1cde485-0d89-4950-b88c-6da918fba8c0)

## 目标

在 `src/api/requestJson.js` 中实现带超时取消、错误状态检查与 JSON 解析的 `requestJson`，并通过页面上的三个按钮验证成功、HTTP 404 与超时中止。

## 运行

在仓库根目录执行：

```bash
npm install --prefix tracks/vue2-core
npm run ex -- vue2-core vue2-fetch-timeout-abort
```

## 任务

1. 打开 `src/api/requestJson.js`，按知识卡实现 `requestJson(url, { method, body, timeout, signal, fetchImpl })`：
   - 创建 `AbortController`，用 `setTimeout` 到点调用 `controller.abort()`；
   - 外部传入 `signal` 时监听其 `abort`（`{ once: true }`），同步中止 `controller`；
   - 用 `fetchImpl(url, { method, headers, body, signal: controller.signal })` 发起请求，`body` 存在时设置 `Content-Type: application/json` 并 `JSON.stringify`；
   - 读取 `response.text()`，仅非空时 `JSON.parse`；
   - `response.ok` 为 `false` 时抛出带 `status` 与 `data` 的错误（消息包含 `HTTP 状态码`）；
   - 成功返回 `{ data, status, headers }`，并在 `finally` 清理定时器与外部监听。
2. 不要改 `src/App.vue` 与 `src/api/mockTransport.js`；页面通过 `fetchImpl` 注入本地模拟请求，离线也能运行。

## 自检

- 点击“快速请求（成功）”：状态显示“成功 200（… ms）”，结果包含 `"ok":true`、`"/api/demo"` 与 `"method":"POST"`。
- 点击“404 响应”：状态显示失败（错误名 `Error`），结果消息包含 `HTTP 404`，说明 `response.ok` 检查生效。
- 点击“慢请求（超时 300ms）”：约 300ms 内返回“失败：AbortError”，结果是中止错误，而不是等待 3 秒成功。

## 理解题

做完后用文字回答下面的问题，不需要写进代码；验收时会检查你的回答。

- [U1] 为什么 fetch 遇到 404/500 响应不会自动 reject，需要手动检查？
- [U2] 为什么读取 JSON 时不能先 `response.json()` 再 `response.text()`？

## 你可以先看

- `src/api/requestJson.js` 的 `TODO` 注释。
- `src/api/mockTransport.js` 中模拟请求如何响应 `options.signal`。
- `src/App.vue` 的 `run(kind)` 如何调用 `requestJson`。
- 对应知识卡的“概念”“最小示例”和“边界与常见错误”部分。
