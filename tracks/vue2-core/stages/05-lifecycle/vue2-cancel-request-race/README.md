# VUE2-5.5 取消请求与竞态处理

对应线上知识卡：[VUE2-5.5 取消请求与竞态处理](https://cordis.234.wiki/cards/517dca85-7e18-4b57-8a42-c2a88ba21f18)

## 目标

连续发起请求时，取消上一次未完成的请求并用序号校验结果，避免旧结果覆盖新结果；组件销毁时也要取消请求。

## 运行

在仓库根目录执行：

```bash
npm install --prefix tracks/vue2-core
npm run ex -- vue2-core vue2-cancel-request-race
```

只想换端口时加 `--port 5174`。首次运行前先安装一次依赖。

## 任务

1. 在 `App.vue` 的 `run(label, delay)` 中：若 `this.controller` 已存在先 `abort()`；创建新的 `AbortController` 存到 `this.controller`，用递增的 `this.seq` 记录本次请求序号（如 `const seq = ++this.seq`）。
2. `await request(label, delay, controller.signal)` 后，只有本次序号仍等于 `this.seq` 时才更新 `result` 与 `loading`；捕获 `AbortError` 时静默忽略。
3. 在 `beforeDestroy` 中取消尚未完成的请求。
4. 先点“慢请求（1200ms）”，立刻再点“快请求（300ms）”，确认最终显示快请求结果，慢请求被取消。

## 自检

- 请求进行中两个按钮仍可点击，能连续制造“慢请求后立刻快请求”的竞态；快速连续点击时，最终结果始终是最后一次点击对应的结果。
- 加载状态在最新请求结束后恢复为 false。
- 被取消的慢请求不会弹出错误，控制台也没有未捕获的 AbortError。

## 理解题

做完后用文字回答下面的问题，不需要写进代码；验收时会检查你的回答。

- [U1] 为什么除了 `abort()` 取消旧请求，还需要序号校验？
- [U2] 为什么捕获 `AbortError` 时只能静默忽略，并且旧请求不能更新 `loading`？

## 你可以先看

- `src/App.vue`
- `src/mockApi.js`
