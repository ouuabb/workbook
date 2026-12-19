# 验收单：vue2-provide-inject-basic

- 练习：`vue2-core/stages/07-provide-inject/42-vue2-provide-inject-basic`
- 知识卡：VUE2-7.1 provide / inject 跨层注入
- 验收版本：1

## 必过项

- [B1] 页面最终显示孙组件 `GrandchildBadge` 的内容为 `Vue2 Console / 2.0.0`。
- [B2] 页面显示中间层 `ChildLayout` 的标题和“这一层既不接收 appMeta，也不透传 props”说明，且 `ChildLayout` 没有接收 `appMeta` 或转发 props 仍能让孙组件显示数据。
- [C1] 只在 `src/GrandchildBadge.vue` 中声明 `inject: ['appMeta']` 并添加 `computed.versionText`（有 `appMeta` 时拼接 `name / version`，为空时返回“未注入”），模板渲染 `versionText`；不改 `App.vue`，不让 `ChildLayout` 接收或提供 `appMeta`。

## 理解题

- [U1] 中间层 `ChildLayout` 既不接收也不转交 `appMeta`，为什么孙组件仍然能拿到它？
  - 关键点：`provide/inject` 基于组件祖先链查找，祖先 `App` 的 `provide` 对所有后代可用；`inject` 会向上查找最近的提供者，不需要中间层逐层通过 props 传递。
- [U2] 如果把 `App.vue` 中 `provide` 的键名 `appMeta` 改名，而 `GrandchildBadge` 的 `inject` 不跟着改，会发生什么？
  - 关键点：`inject` 找不到对应键，注入值为 `undefined`；`versionText` 走空值兜底返回“未注入”，页面不再显示元信息；两边键名必须一致。

## 不检查

- 页面布局、配色、字体和面板样式。
- 本练习未要求的其他 provide/inject 项、响应式处理或路由切换。
