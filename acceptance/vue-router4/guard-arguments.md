# 验收单：guard-arguments

- 练习：`vue-router4/stages/04-guards/09-guard-arguments`
- 知识卡：ROUTER4-4.2 守卫参数 to/from/next 全解
- 验收版本：1

## 必过项

- [B1] 未登录时点击“机密页 /secret”，地址变为 `/login?redirect=/secret`，登录页“redirect 参数”显示 `/secret`。
- [B2] 点击“切换登录状态”后再点击“机密页 /secret”，进入 SecretView，地址为 `/secret`，不再跳登录页。
- [B3] 已登录状态下直接访问 `/login` 仍能打开登录页，页面不会强制跳走。
- [C1] 只在 `src/router/index.js` 补全全局 `beforeEach`：根据 `to.meta.requiresAuth` 与已导出的 `loggedIn.value` 判断，未登录时重定向到登录页并带上 `redirect: to.fullPath`，否则继续导航；保留 `loggedIn` 导出和现有路由表，不改 `App.vue` 与视图文件，不引入额外依赖。

## 理解题

- [U1] 为什么未登录时要调用 `next({ name: 'login', query: { redirect: to.fullPath } })`，而不是 `next(false)` 或直接不调用 `next`？
  - 关键点：`next(false)` 只是取消导航并停在原页；不调用 `next` 会卡住导航；传入新的路由位置才会重定向到登录页，同时把原目标记在 query 里供登录后返回。
- [U2] `redirect` 为什么使用 `to.fullPath` 而不是 `to.path`？
  - 关键点：`to.fullPath` 包含路径、query 和 hash，能完整记录用户原本要访问的地址；`to.path` 会丢掉 query/hash。

## 不检查

- 页面布局、配色、字体、按钮及导航样式。
- 本练习没有要求的登录后自动回跳、持久化登录态、动态路由或额外依赖。
