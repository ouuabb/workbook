# 验收单：v3-reactivity-debug

- 练习：`vue3-core/stages/02-reactivity/22-v3-reactivity-debug`
- 知识卡：VUE3-2.3.4 响应式丢失怎么排查
- 验收版本：1

## 必过项

- [B1] 页面初始显示 `theme：light，count：0`。
- [B2] 点击“切换主题”后主题在 `light` / `dark` 间切换，多次点击仍有效；点击“加 1”后 `count` 持续增长。
- [C1] 删除 `const { count } = state`，模板里 `count` 改为 `state.count`；把 `let state` 改成 `const state`；`toggleTheme` 直接修改 `state.theme`，不再整体赋值 `reactive({...})`；保持 `increment` 中 `state.count += 1` 不变。

## 理解题

- [U1] 排查响应式丢失可以从哪三层入手？
  - 关键点：值是否仍经过代理（是否解构/复制）；容器是否支持响应式（是否 `reactive` 对象、是否 shallow）；渲染 effect 是否仍订阅旧对象（是否整体替换导致断链）。
- [U2] 本题两个 bug 分别为什么导致页面不更新？
  - 关键点：解构得到的是普通值副本，不随 `state.count` 变化；整体替换 `state` 后模板依赖仍指向旧代理，新代理变化不会通知旧依赖。

## 不检查

- 页面布局、配色、字体、按钮样式和额外装饰。
- 本练习没有要求的额外字段、持久化或额外依赖。
