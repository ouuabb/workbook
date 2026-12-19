# 验收单：v3-reactive-replace

- 练习：`vue3-core/stages/02-reactivity/17-v3-reactive-replace`
- 知识卡：VUE3-2.2.5 reactive 整体替换为什么丢响应式
- 验收版本：1

## 必过项

- [B1] 页面初始显示 `theme：light`。
- [B2] 每次点击“切换主题”都在 `light` / `dark` 间切换，连续多次点击页面仍持续更新。
- [C1] 把 `let state` 改成 `const state`，`toggle()` 中直接修改 `state.theme`，不再给 `state` 整体赋值为新的 `reactive({...})`，保持模板绑定 `state.theme` 不变。

## 理解题

- [U1] 为什么执行 `state = reactive({...})` 后模板不再跟着新对象更新？
  - 关键点：模板的渲染 effect 收集依赖的是旧代理；变量指向新代理不能替换旧依赖关系，也没有通知旧代理的依赖；新对象未经过模板重新读取。
- [U2] 为什么直接修改 `state.theme` 可以持续更新？
  - 关键点：`state` 始终指向同一个 `reactive` 代理；通过该代理写入属性会触发依赖更新，模板重新读取新值。

## 不检查

- 页面布局、配色、字体、按钮样式和额外装饰。
- 本练习没有要求的持久化、多个字段或额外依赖。
