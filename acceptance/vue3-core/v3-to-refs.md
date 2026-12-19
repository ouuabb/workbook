# 验收单：v3-to-refs

- 练习：`vue3-core/stages/02-reactivity/21-v3-to-refs`
- 知识卡：VUE3-2.3.3 toRefs 是什么
- 验收版本：1

## 必过项

- [B1] 页面初始显示 `0 次 · 最近 无`。
- [B2] 点击“记一次”后显示 `1 次 · 最近 /get`，继续点击计数继续增长。
- [C1] 用 `toRefs(state)` 解构出 `total` 和 `lastUrl` 替换占位的普通变量，保持 `record` 中对 `state.total` 和 `state.lastUrl` 的修改不变，模板直接使用解构出的 `total` 和 `lastUrl`。

## 理解题

- [U1] `toRefs` 返回的新对象本身是不是响应式？
  - 关键点：返回的是普通对象，不是 `reactive` 代理；它的每个属性是指向源对象对应属性的 ref。
- [U2] 为什么解构后 `total` 和 `lastUrl` 仍能随 `state` 更新？
  - 关键点：`toRefs` 生成的每个 ref 通过与源属性同步的 getter/setter 转发读写；模板对顶层 ref 自动解包。

## 不检查

- 页面布局、配色、字体、按钮样式和额外装饰。
- 本练习没有要求的其他字段、请求或额外依赖。
