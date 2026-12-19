# 验收单：v3-watcheffect-vs-watch

- 练习：`vue3-core/stages/04-watch/37-v3-watcheffect-vs-watch`
- 知识卡：VUE3-4.2.2 watchEffect 与 watch 的区别
- 验收版本：1

## 必过项

- [B1] 首屏 `preview` 显示“还没有地址”，`log` 为空。
- [B2] 输入 URL 后 `preview` 变为 `GET ...`，而 `watch` 在建立时没有执行（未修改前 `log` 保持为空）。
- [B3] 修改 URL 后 `log` 记录从「旧值」改为「新值」的变化。
- [C1] 用 `watchEffect` 更新 `preview`（空时为 `还没有地址`，否则为 `GET ${url.value}`）；用 `watch(url, (next, prev) => ...)` 更新 `log` 为 `从「旧值」改为「新值」`；保留预注册的初始值，不改模板。

## 理解题

- [U1] 首屏为什么 `preview` 有值而 `log` 为空？
  - 关键点：`watchEffect` 注册时立即执行一次，所以首屏就写出 `preview`；`watch` 默认惰性，只在 `url` 变化后才执行回调，首屏不产生日志。
- [U2] 为什么 `preview` 不需要显式写监听源，而 `log` 需要？
  - 关键点：`watchEffect` 在执行过程中自动收集读取到的 `url.value` 作为依赖；`watch` 必须显式指定监听源 `url`，变化时再以新值和旧值调用回调。

## 不检查

- 页面布局、配色、字体、输入框样式和额外装饰。
- 本练习没有要求的请求预览、历史记录或额外依赖。
