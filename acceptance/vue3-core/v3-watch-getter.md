# 验收单：v3-watch-getter

- 练习：`vue3-core/stages/04-watch/33-v3-watch-getter`
- 知识卡：VUE3-4.1.6 watch 监听对象属性
- 验收版本：1

## 必过项

- [B1] 初始提示为“只监听 URL，换方法不会触发”。
- [B2] 修改 URL 后 `tip` 显示 URL 从旧值到新值的变化。
- [B3] 切换 GET/POST 后 `tip` 保持不变。
- [C1] 用 `watch(() => form.value.url, (next, prev) => ...)` 更新 `tip` 为 `URL 从「旧值」改成「新值」`，只监听 `form.value.url` 这一个字段，不监听整个 `form`，不改模板。

## 理解题

- [U1] 为什么用 getter 源监听单个字段，而不是直接 `watch(form, ...)`？
  - 关键点：getter 只追踪执行中读取的 `form.value.url`，只有 URL 变化才触发；直接监听 `form` 对象默认看引用或需深度遍历，无法只精确响应某一个字段。
- [U2] 回调里的“旧值→新值”从哪里来？
  - 关键点：`watch` 回调的第二、第三个参数分别是 getter 返回的新值与旧值；用它们拼接提示即可。

## 不检查

- 页面布局、配色、字体、下拉框样式和额外装饰。
- 本练习没有要求的请求发送、校验或额外依赖。
