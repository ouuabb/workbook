# 验收单：v3-reactive-destructure

- 练习：`vue3-core/stages/02-reactivity/16-v3-reactive-destructure`
- 知识卡：VUE3-2.2.4 reactive 解构为什么丢响应式
- 验收版本：1

## 必过项

- [B1] 页面初始显示 `count：0`，点击“加 1”后 `count` 递增。
- [B2] 提示文字 `点击加 1` 正常显示。
- [C1] 删除 `const { count, label } = state`，把模板中对 `count`、`label` 的引用改为 `state.count`、`state.label`，保持 `increment` 中 `state.count += 1` 不变，不引入 `toRefs` / `toRef`。

## 理解题

- [U1] 为什么解构出来的 `count` 只是值副本，修改它不会触发页面更新？
  - 关键点：解构读取属性时取到的是当时的普通数值；它不是代理引用，后面对 `state.count` 的修改不会同步到这个副本，模板绑定副本也不会重新渲染。
- [U2] 修复后为什么模板使用 `state.count` 就能随 `increment` 更新？
  - 关键点：模板读取 `state.count` 经过 reactive 代理，被收集为依赖；`increment` 通过代理写入触发依赖更新。

## 不检查

- 页面布局、配色、字体、按钮样式和额外装饰。
- 本练习没有要求的 `toRefs` / `toRef` 改写或其他功能。
