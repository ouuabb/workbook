# 验收单：v3-watcheffect-cleanup

- 练习：`vue3-core/stages/04-watch/38-v3-watcheffect-cleanup`
- 知识卡：VUE3-4.2.3 watchEffect 的清理函数
- 验收版本：1

## 必过项

- [B1] 快速连续输入时，过 300ms 后只看到最后一次输入对应的搜索结果。
- [B2] 停止输入 300ms 后 `result` 更新为 `搜索「关键字」`。
- [B3] 清空输入后页面不再显示旧结果，且不会残留上一轮未清理的定时器。
- [C1] 用 `watchEffect((onCleanup) => { ... })` 实现 300ms 防抖：在同步段注册 `onCleanup(() => clearTimeout(timer))`，用 `setTimeout` 在延迟后更新 `result`；不引入额外依赖，不改模板结构。

## 理解题

- [U1] `onCleanup` 什么时候执行？为什么能起到防抖作用？
  - 关键点：effect 依赖变化触发下一轮执行前，会先调用上一轮注册的清理函数；清除上一次定时器后，只有最后一次输入的回调会生效。
- [U2] 为什么必须在同步段注册 `onCleanup`？
  - 关键点：`onCleanup` 只在 effect 同步执行期间注册才会被当前 effect 记录；放到 `setTimeout` 等异步回调里注册不会被识别，上一轮的定时器可能清不掉。

## 不检查

- 页面布局、配色、字体、输入框样式和额外装饰。
- 本练习没有要求的真实搜索请求、缓存或额外依赖。
