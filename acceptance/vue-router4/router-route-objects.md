# 验收单：router-route-objects

- 练习：`vue-router4/stages/06-advanced/15-router-route-objects`
- 知识卡：ROUTER4-6.2 路由对象（$router/$route、useRouter/useRoute、resolve）
- 验收版本：1

## 必过项

- [B1] 页面“解析结果 resolved.fullPath”显示 `/items/42?tab=info`。
- [B2] 点击“用 push 跳到 /items/7”后地址变为 `/items/7`，页面当前 name 为 `item`、params 包含 `id: "7"`、matched 数量为 1。
- [B3] 进入 `/items/7` 后顶部“当前 fullPath”和“当前 path”均为 `/items/7`，并渲染 ItemView 显示条目 7。
- [C1] 只在 `src/App.vue` 的 TODO 处用 `router.resolve` 计算 `resolved`、用 `router.push({ name: 'item', params: { id: 7 } })` 实现 `goItem`；保留路由表、`useRoute`/`useRouter` 的既有用法和视图文件，不引入额外依赖。

## 理解题

- [U1] `route.path` 和 `route.fullPath` 有什么区别？访问 `/items/7?tab=info#top` 时两者各包含什么？
  - 关键点：`path` 只有路径部分 `/items/7`；`fullPath` 包含路径、query 和 hash，如 `/items/7?tab=info#top`。
- [U2] 为什么用 `router.resolve({ name: 'item', params: { id: 42 }, query: { tab: 'info' } })` 能直接算出 `/items/42?tab=info`，而不是只有真正跳转后才拿得到？
  - 关键点：`resolve` 按命名路由和参数解析出目标位置对象，不执行导航；参数会填入命名路由的路径，query 被拼成查询串，结果对象带 `fullPath`。

## 不检查

- 页面布局、配色、字体和按钮样式。
- 本练习没有要求的守卫、重定向、懒加载或额外依赖。
