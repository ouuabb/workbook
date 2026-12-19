# 验收单：meta-scroll-404

- 练习：`vue-router4/stages/05-meta-scroll/11-meta-scroll-404`
- 知识卡：ROUTER4-5.1 meta、scrollBehavior 与 404
- 验收版本：1

## 必过项

- [B1] 访问 `/guide` 时浏览器标签页标题为“指南 · Router 练习”，页面“meta.title”显示“指南”。
- [B2] 访问 `/nope/123` 显示 NotFoundView，页面“当前 name”为 `not-found`，标签页标题为“页面不存在 · Router 练习”，且 NotFoundView 显示实际访问路径 `/nope/123`。
- [B3] 在 `/guide`、`/` 与不存在地址之间切换时，标签页标题随目标路由的 `meta.title` 更新，不会停在旧标题。
- [C1] 只在 `src/router/index.js` 的 TODO 处添加末尾 catch-all 404 记录并用 `router.afterEach` 按 `(to.meta.title ?? '默认标题') + ' · Router 练习'` 写入 `document.title`；保留现有路由和 meta，不改 `App.vue`、`NotFoundView.vue` 或入口，不引入额外依赖。

## 理解题

- [U1] 兜底路由为什么写成 `path: '/:pathMatch(.*)*'`，而不是 `path: '/:path'` 或 `path: '*'`？
  - 关键点：`pathMatch` 搭配 `.*` 能匹配包含多段斜杠的任意剩余路径，从而接住 `/nope/123` 这类地址；只写 `/:path` 只能匹配单段，`path: '*'` 不是 Vue Router 4 的兜底写法。
- [U2] 为什么在 `afterEach` 里更新 `document.title`，而不是在 `beforeEach` 里更新？
  - 关键点：`afterEach` 在导航已确认完成后执行，读到的是最终进入的路由；放在 `beforeEach` 可能在导航被取消或重定向时提前改掉标题，与实际页面不符。

## 不检查

- 页面布局、配色、字体、404 页面装饰和标签页图标。
- 本练习没有要求的滚动行为、重定向、alias、守卫或额外依赖。
