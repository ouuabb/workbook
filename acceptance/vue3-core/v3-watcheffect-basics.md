# 验收单：v3-watcheffect-basics

- 练习：`vue3-core/stages/04-watch/36-v3-watcheffect-basics`
- 知识卡：VUE3-4.2.1 watchEffect 是什么
- 验收版本：1

## 必过项

- [B1] 首屏 `status` 显示“空闲，命中 0”。
- [B2] 输入关键字后 `status` 显示“搜索「xxx」，命中 0”。
- [B3] 点击“+1”后 `status` 中的命中数随 `hits` 增加，无论是否输入了关键字。
- [C1] 用 `watchEffect` 自动读取 `keyword.value` 与 `hits.value` 并写入 `status.value`（有关键字时为 `搜索「${keyword.value}」，命中 ${hits.value}`，否则为 `空闲，命中 ${hits.value}`）；不显式声明监听源，不手动调用 effect，不改模板。

## 理解题

- [U1] `watchEffect` 如何自动收集依赖？
  - 关键点：effect 注册时立即执行回调，执行期间读取的响应式属性会被自动追踪；属性变化后 effect 重新执行，并重新收集依赖。
- [U2] `watchEffect` 与 `watch` 在首次执行上有什么差异？
  - 关键点：`watchEffect` 注册时立即执行一次；`watch` 默认惰性，源变化才执行，除非设置 `immediate: true`。

## 不检查

- 页面布局、配色、字体、按钮样式和额外装饰。
- 本练习没有要求的搜索请求、防抖或额外依赖。
