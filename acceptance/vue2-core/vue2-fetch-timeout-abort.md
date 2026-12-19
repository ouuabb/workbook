# 验收单：vue2-fetch-timeout-abort

- 练习：`vue2-core/stages/10-project-practice/56-vue2-fetch-timeout-abort`
- 知识卡：VUE2-10.2 fetch、超时与 AbortController
- 验收版本：1

## 必过项

- [B1] 点击“快速请求（成功）”后状态显示 `成功 200（… ms）`，结果 JSON 包含 `"ok":true`、`"/api/demo"`、`"method":"POST"`，且带有 `Content-Type: application/json` 请求头的体现。
- [B2] 点击“404 响应”后状态显示失败且错误名为 `Error`，结果消息包含 `HTTP 404`，说明 `response.ok` 的检查生效。
- [B3] 点击“慢请求（超时 300ms）”后在约 300ms 内返回失败，错误名为 `AbortError`，而不是等待约 3 秒后成功。
- [C1] 只在 `src/api/requestJson.js` 的 TODO 处实现 `requestJson`：用 `AbortController` 与 `setTimeout` 到点中止；外部 `signal` 中止时同步中止内部 controller（监听 `{ once: true }`）；用 `fetchImpl(url, { method, headers, body, signal: controller.signal })`，有 `body` 时设置 `Content-Type: application/json` 并 `JSON.stringify`；先读 `response.text()`，非空才 `JSON.parse`；`response.ok` 为 `false` 时抛出带 `status` 与 `data`、消息包含 HTTP 状态码的错误；成功返回 `{ data, status, headers }`；`finally` 清理定时器与外部监听；不改 `App.vue` 和 `mockTransport.js`。

## 理解题

- [U1] 为什么 fetch 遇到 404/500 响应不会自动 reject，需要手动检查？
  - 关键点：fetch 只在网络错误、跨域失败或被中止等情况下 reject；HTTP 404/500 仍是一次完成的 HTTP 响应，只是 `response.ok` 为 `false`；需要自己读取状态并用 `response.ok` 判断后抛出错误。
- [U2] 为什么读取 JSON 时不能先 `response.json()` 再 `response.text()`？
  - 关键点：响应 body 是一次性可读流，`response.json()` 会消费并读取 body；之后再次读取会因 body 已被消费而报错；本练习先 `text()` 读取文本，空文本不解析，非空再 `JSON.parse`。

## 不检查

- 页面布局、配色、字体、按钮和结果文本样式。
- 真实网络请求与后端接口；本练习通过 `fetchImpl` 注入本地模拟传输。
- 超时时间的精确毫秒误差，只要求在超时附近失败而非等待完整慢响应。
