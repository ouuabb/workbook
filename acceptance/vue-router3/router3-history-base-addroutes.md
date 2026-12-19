# 验收单：router3-history-base-addroutes

- 练习：`vue-router3/stages/06-advanced/10-router3-history-base-addroutes`
- 知识卡：ROUTER3-5.2 history 模式部署、base、404、addRoutes 与动态路由
- 验收版本：1

## 必过项

- [B1] 初始未加载报表路由时页面不显示“报表”入口，直接访问 `/reports` 不会显示报表页；点击“加载报表路由”后，“报表路由已加载”显示 `true`，导航区出现“报表”入口。
- [B2] 加载后点击“报表”进入 `/reports` 并显示报表页；此时访问不存在的 `/missing` 会显示 404 页面。
- [C1] 只在 `src/App.vue` 的 `loadReports` 中完成：调用 `this.$router.addRoutes` 追加路径 `/reports`（`name: 'reports'`、组件 `ReportsView`）以及放在末尾的 `{ path: '*', name: 'not-found', component: NotFoundView }`，然后把 `reportsLoaded` 设为 `true`；不要把通配路由写进静态 `src/router/index.js`，不改其他路由配置和页面。

## 理解题

- [U1] 为什么 404 通配路由必须跟在动态追加的 `/reports` 路由之后，而不能提前存在于路由表？
  - 关键点：路由匹配按顺序进行；`*` 若在 `/reports` 之前会先匹配所有地址，包括 `/reports`；动态追加时也要把通配记录放在数组末尾，才能让报表路由优先命中。
- [U2] 为什么初始状态访问 `/reports` 没有报表页，调用 `addRoutes` 后又可以访问？
  - 关键点：初始 router 的 matcher 只注册了静态路由 `/`；`addRoutes` 在运行时把新路由记录加入 matcher；新路径之后才能被解析和匹配，因此 `/reports` 在追加前不存在对应路由记录。

## 不检查

- 页面布局、配色、按钮样式、提示文字样式和装饰。
- 本练习没有要求的服务器 history 回退配置、权限控制或更多动态路由。
