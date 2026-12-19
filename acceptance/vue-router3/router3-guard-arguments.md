# 验收单：router3-guard-arguments

- 练习：`vue-router3/stages/04-guards/08-router3-guard-arguments`
- 知识卡：ROUTER3-4.2 守卫参数 to/from/next 全解
- 验收版本：1

## 必过项

- [B1] 点击“允许进入”后地址变为 `/private?allow=1`，页面显示“受守卫控制的页面”。
- [B2] 点击“拒绝并重定向”后地址变为 `/denied`，页面显示“已重定向到拒绝页”，来源处显示尝试访问的 `/private?allow=0`，不会停留在 `/private?allow=0`。
- [B3] 点击“无参数访问”时导航被取消，地址栏停留在点击前的页面，页面不显示“受守卫控制的页面”。
- [C1] 只修改 `src/router/index.js` 中 `/private` 的 `beforeEnter`，依据 `to.query.allow` 分支：`'1'` 调用 `next()`；`'0'` 用 `next({ path: '/denied', query: { from: to.fullPath } })` 重定向；其他值调用 `next(false)`；不改导航链接、视图和其他路由。

## 理解题

- [U1] 为什么这里判断 `to.query.allow === '1'` 而不是判断 `to.query.allow` 是否为真？
  - 关键点：query 的值来自 URL，是字符串；字符串 `'0'` 也是真值，用真值判断会把 `allow=0` 误放行；需要与 `'1'`、`'0'` 显式比较。
- [U2] `next()`、`next(false)` 和 `next('/denied')` 对当前导航分别有什么作用？
  - 关键点：`next()` 确认并继续当前导航；`next(false)` 中止导航，地址和页面保持原样；`next(location)` 中断当前导航并重定向到新的目标地址。

## 不检查

- 页面布局、配色、按钮样式和装饰。
- 本练习没有要求的登录态、权限持久化或其他守卫参数展示。
