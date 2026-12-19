# 验收单：v3-reactive-deep

- 练习：`vue3-core/stages/02-reactivity/15-v3-reactive-deep`
- 知识卡：VUE3-2.2.3 reactive 的深层代理
- 验收版本：1

## 必过项

- [B1] 页面初始显示 `name：Ada，theme：light`。
- [B2] 点击“改名”后 `name` 变为 `Grace`；点击“切换主题”后 `theme` 在 `light` / `dark` 间切换。
- [C1] 直接修改 `state.user.profile.name` 与 `state.settings.theme`，不重新赋值 `state` 或中间层对象，不改模板结构。

## 理解题

- [U1] `state.user.profile.name` 这类嵌套属性是怎么变成响应式的？
  - 关键点：`reactive` 默认深层代理；访问嵌套对象属性时若值为对象，会返回其响应式代理（惰性递归），修改被追踪。
- [U2] 为什么直接修改最里层属性也能更新页面？
  - 关键点：嵌套对象的读写都经过各自代理的 `get`/`set`，依赖在读取时被收集、修改时被触发。

## 不检查

- 页面布局、配色、字体、按钮样式和额外装饰。
- 本练习没有要求的浅层响应式、持久化或额外依赖。
