# 验收单：router3-guard-types

- 练习：`vue-router3/stages/04-guards/07-router3-guard-types`
- 知识卡：ROUTER3-4.1 三类守卫
- 验收版本：1

## 必过项

- [B1] 从 `/` 进入 `/guarded` 后，页面守卫日志依次出现 `global:beforeEach / -> /guarded`、`route:beforeEnter / -> /guarded`、`component:beforeRouteEnter / -> /guarded`，随后出现 `global:afterEach /guarded`。
- [B2] 从 `/guarded` 返回 `/` 后，日志新增 `global:beforeEach /guarded -> /` 与 `component:beforeRouteLeave /guarded -> /`（以及 `global:afterEach /`）。
- [C1] 只补全 `src/router/index.js` 的全局 `router.beforeEach` TODO：把 `'global:beforeEach ' + from.fullPath + ' -> ' + to.fullPath` 追加到 `guardLog` 并调用 `next()`；不修改路由独享 `beforeEnter`、组件内守卫、`afterEach`、`guardLog.js` 或 `App.vue`。

## 理解题

- [U1] 为什么进入 `/guarded` 时的记录顺序是全局、路由独享、组件内，而离开时先看到全局和组件内离开守卫？
  - 关键点：进入新路由时依次经过全局前置守卫、目标路由的 `beforeEnter`、目标组件的 `beforeRouteEnter`，确认后触发 `afterEach`；离开当前路由时执行全局前置守卫和当前组件的 `beforeRouteLeave`，目标路由的 `beforeEnter` 属于进入新路由的阶段。
- [U2] 如果全局 `beforeEach` 忘记调用 `next()`，页面会发生什么？
  - 关键点：导航会停在等待状态，不会继续确认，目标路由不渲染、不会触发 `afterEach`；守卫必须调用 `next()` 放行，或用 `next(false)`/`next(location)` 取消或重定向。

## 不检查

- 日志列表的布局、配色、字体和装饰样式。
- 本练习没有要求的异步守卫、更多路由或守卫中的权限逻辑。
