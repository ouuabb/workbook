# 验收单：v3-nav-watch

- 练习：`vue3-nav/stages/04-watch/07-v3-nav-watch`
- 知识卡：VUE3-4.1 watch：盯住变化再做副作用
- 验收版本：1

## 必过项

- [B1] 初始日志含 `undefined → ""`。
- [B2] 输入 `a` 后日志追加 `"" → "a"`，输入 `ab` 后追加 `"a" → "ab"`。
- [C1] 使用 `watch(keyword, (newValue, oldValue) => ..., { immediate: true })` 记录变化。

## 理解题

- [U1] `immediate: true` 下第一次回调的 `oldValue` 是什么？
  - 关键点：`oldValue` 为 `undefined`，因为首次执行时没有上一值。
- [U2] 为什么监听 reactive 对象内部属性时常用 getter 源？
  - 关键点：直接监听 reactive 对象会隐式深度遍历全部属性；getter 精确返回关心的属性，订阅范围小且能拿到新旧值。

## 不检查

- 页面布局、配色细节、字体和额外装饰。
- 本练习没有要求的路由、组件拆分或额外依赖。
