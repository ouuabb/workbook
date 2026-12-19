# 验收单：history-deploy-fallback

- 练习：`vue-router4/stages/06-advanced/16-history-deploy-fallback`
- 知识卡：ROUTER4-6.3 history 部署、base、404、重定向、alias 与导航失败回退
- 验收版本：1

## 必过项

- [B1] 访问 `/old` 或 `/legacy` 时显示 NewView，地址栏分别保持 `/old`、`/legacy`，页面“当前 name”为 `new`。
- [B2] 访问 `/go` 后地址栏变为 `/new`，页面显示 NewView，“当前 name”为 `new`。
- [B3] 访问 `/missing/path` 时显示 NotFoundView，“当前 name”为 `not-found`，页面显示未匹配地址 `/missing/path`。
- [C1] 只在 `src/router/index.js` 的 TODO 处为 `/new` 增加 `alias: ['/old', '/legacy']`、把 `/go` 改为 `redirect: '/new'` 并移除其组件、在末尾添加 `/:pathMatch(.*)*` 的 catch-all 404 记录；保留现有 history 配置和其他路由，不改 `App.vue` 与视图文件，不引入额外依赖。

## 理解题

- [U1] `/old` 配成 alias、`/go` 配成 redirect，为什么两者的地址栏和命中 name 表现不同？
  - 关键点：alias 让同一路由记录同时匹配多个路径，访问 `/old` 仍保留 `/old` 地址和记录 name `new`；redirect 在匹配后把导航改写到 `/new`，地址栏随之变为 `/new` 并重新匹配 `new` 记录。
- [U2] 为什么末尾要加 `/:pathMatch(.*)*` 的 catch-all 路由？没有它时访问 `/missing/path` 会怎样？
  - 关键点：`pathMatch` 配合 `.*` 匹配任意多段的剩余路径，为所有未命中的地址提供 404 页面；没有它时该地址 `matched` 为空，`RouterView` 无组件可渲染，也不会得到 `not-found` 这个 name。

## 不检查

- 页面布局、配色、字体和导航样式。
- 本练习没有要求的服务器 Nginx 配置、导航失败回调、滚动行为或额外依赖。
