# 验收单：v3-reactive-basics

- 练习：`vue3-core/stages/02-reactivity/13-v3-reactive-basics`
- 知识卡：VUE3-2.2.1 reactive 是什么
- 验收版本：1

## 必过项

- [B1] 页面初始显示 `theme：light，clicks：0`。
- [B2] 点击“切换主题”后 `theme` 在 `light` / `dark` 之间切换；点击“点一下”后 `clicks` 递增。
- [C1] 在 `toggleTheme` 和 `countClick` 中直接读写 `state.theme` 与 `state.clicks`，不整体替换 `state`，不引入额外依赖，不改模板结构。

## 理解题

- [U1] `reactive` 返回的代理和原对象共享的是不是同一份数据？
  - 关键点：共享同一目标对象；代理只是读写拦截层，通过代理修改会作用到原对象，反之亦然。
- [U2] `reactive` 是如何追踪属性读写并触发更新的？
  - 关键点：用 `Proxy` 的 `get`/`set`（及删除等）拦截；读取时收集依赖 effect，写入时触发相关 effect 重新执行。

## 不检查

- 页面布局、配色、字体、按钮样式和额外装饰。
- 本练习没有要求的其他响应式 API 或持久化。
