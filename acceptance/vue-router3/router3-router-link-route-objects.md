# 验收单：router3-router-link-route-objects

- 练习：`vue-router3/stages/03-navigation/06-router3-router-link-route-objects`
- 知识卡：ROUTER3-3.2 RouterLink 与 $router/$route 对象
- 验收版本：1

## 必过项

- [B1] 导航区“集合详情”链接通过命名路由对象携带参数，点击后地址变为 `/collections/c1?tab=info`，页面显示集合详情 c1。
- [B2] 自定义链接渲染为 `<a>`，点击能在首页与目标路由间切换且不触发整页刷新；当它处于激活状态时该 `<a>` 带 `on` 类名，离开首页后不再带该激活类。
- [B3] 页面实时显示当前 `$route.fullPath`、`params`、`query` 和 `matched.length`，并在切换路由后同步更新（例如详情页 `params` 含 `collectionId: 'c1'`、`matched.length` 为 1）。
- [C1] 只在 `src/App.vue` 的自定义 `router-link` 作用域插槽 TODO 中渲染 `<a>`，绑定 `:href="href"` 和 `@click="navigate"`，在 `isActive` 为真时加 `on` 类；不要保留占位 `<span>` 或改成整页跳转，不改路由表、视图和 `main.js`。

## 理解题

- [U1] `$router` 和 `$route` 分别是什么，职责有什么区别？
  - 关键点：`$router` 是路由实例，提供 `push`/`replace` 等导航方法；`$route` 是当前路由信息对象，只读地提供 `path`/`params`/`query`/`matched` 等；导航后 `$route` 会更新。
- [U2] 为什么自定义链接要用 `custom` 和 `v-slot="{ href, navigate, isActive }"`？
  - 关键点：`custom` 关闭 router-link 默认渲染的 `<a>` 和默认类名，把渲染控制交给插槽；插槽提供解析后的 `href`、执行路由跳转的 `navigate` 和激活状态 `isActive`；绑定 `navigate` 可以在不刷新整页的前提下切换路由，同时保留 `href` 供正常链接行为使用。

## 不检查

- 自定义链接的布局、配色、字体、装饰和具体标签之外的样式。
- 本练习没有要求额外的激活类、路由过渡动画或手动监听 `popstate`。
