# 验收单：router3-record-fields

- 练习：`vue-router3/stages/02-routes/02-router3-record-fields`
- 知识卡：ROUTER3-1.2 Vue Router 3 路由记录字段全解
- 验收版本：1

## 必过项

- [B1] 访问 `/profile/7` 时页面显示 `props 收到的 id：7`（`id` 不是未传入），且 `$route.meta.title` 显示 `资料`。
- [B2] 访问 `/old` 后地址栏变为 `/` 并渲染首页；访问 `/legacy` 时地址栏保持 `/legacy`，页面仍渲染首页。
- [C1] 只修改 `src/router/index.js` 的路由记录：给 `profile` 路由加 `props: true` 和 `meta: { title: '资料' }`，新增 `/old` 到 `/` 的 `redirect`，给首页路由加 `alias: '/legacy'`；保留通配 404 在最后，不改 `App.vue`、视图和 `main.js`。

## 理解题

- [U1] `/old` 与 `/legacy` 最终都显示首页，为什么一个会改写地址栏、一个不会？
  - 关键点：`redirect` 在匹配 `/old` 后发起重定向到新地址 `/`，浏览器地址随导航改变；`alias` 是同一路由记录的另一个路径别名，直接按该路径匹配并渲染组件，地址保持不变。
- [U2] 给 `profile` 路由配置 `props: true` 后，`ProfileView` 的 `id` 是从哪里来的，这样写有什么好处？
  - 关键点：路由把动态段参数作为 props 传给组件；`ProfileView` 不必通过 `$route.params` 读取；组件与路由对象解耦，便于复用和测试。

## 不检查

- 页面布局、配色、字体、导航样式和额外装饰。
- 本练习没有要求的其他路由字段、嵌套路由或参数校验。
