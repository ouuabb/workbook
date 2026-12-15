---
id: VUE2-5.5
title: 取消请求与竞态处理
series: 5
project_refs:
  - starters/vue2-project/src/mixins/requestRunner.js
  - starters/vue2-project/src/views/RequestDetailView.vue
coverage_level: exercised
verification: 练习版 src/mixins/requestRunner.js:112 的 @todo；快速切换请求，旧响应不会覆盖新结果
---

# VUE2-5.5 取消请求与竞态处理

## 概念

- `fetch` 用 `AbortController` 取消；`controller.abort()` 会让 promise 以 `AbortError` 拒绝。
- 组件销毁或发起新请求前，应 abort 上一个请求，避免「旧响应后到覆盖新状态」。
- 也可以用请求序号（requestId）判断：只有最新一次请求的结果才写入。
- Vue 2 组件里把 controller 存在实例字段（不必放进 data），在 `beforeDestroy` 统一 abort。

## 最小示例

```js
export default {
  name: 'RequestRunner',
  data() {
    return { loading: false, result: null, error: '' }
  },
  created() {
    this.activeController = null
    this.requestSeq = 0
  },
  beforeDestroy() {
    if (this.activeController) this.activeController.abort()
  },
  methods: {
    async send(params) {
      if (this.activeController) this.activeController.abort()
      const controller = new AbortController()
      this.activeController = controller
      const seq = ++this.requestSeq
      this.loading = true
      this.error = ''
      try {
        const response = await fetch('/api/send', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(params),
          signal: controller.signal
        })
        const payload = await response.json()
        if (seq !== this.requestSeq) return // 过期响应直接丢弃
        this.result = payload
      } catch (error) {
        if (error.name === 'AbortError') return
        this.error = error.message
      } finally {
        if (seq === this.requestSeq) this.loading = false
      }
    }
  }
}
```

## 边界与常见错误

- abort 后 `finally` 仍会执行；不要无差别把 `loading` 置 false，否则新请求还在进行时 UI 会闪。
- 只 abort 不校验序号仍可能被「abort 前已 resolve」的响应覆盖，两者结合最稳。
- `AbortError` 不是异常，不应展示给用户；按 `error.name` 过滤。
- 请求库（axios）用 `CancelToken`/`signal`，Vue 2 项目里不要混用 Vue 3 的 `onCleanup`。

## 项目落点

- `starters/vue2-project-exercises/src/mixins/requestRunner.js:112` 的 5.1.5 练习：发起新请求前 abort 旧 controller，并在 `beforeDestroy` 清理。
- `starters/vue2-project/src/views/RequestDetailView.vue` 在路由参数变化时取消上一次发送。

## 自测

1. 为什么 abort 后还要校验请求序号？
2. `AbortError` 应该展示给用户吗？
3. controller 放 data 与放实例字段有何差别？

## 官方文档

- [MDN：AbortController](https://developer.mozilla.org/zh-CN/docs/Web/API/AbortController)
- [MDN：Fetch API](https://developer.mozilla.org/zh-CN/docs/Web/API/Fetch_API)
