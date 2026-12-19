# 验收单：router3-setup-routes

- 练习：`vue-router3/stages/01-start/01-router3-setup-routes`
- 知识卡：ROUTER3-1.1 Vue Router 3 安装与路由表
- 验收版本：1

## 必过项

- [B1] 打开 `/` 时页面渲染首页（出现“首页”标题），地址栏路径为 `/` 且不带 `#`，页面“匹配记录 name”显示 `home`。
- [B2] 点击导航“关于”后地址变为 `/about`（不带 `#`），页面渲染关于页（出现“关于”），页面“匹配记录 name”显示 `about`。
- [C1] 只修改 `src/router/index.js` 的 TODO 位置，把已定义的 `routes` 传给 `new VueRouter({ mode: 'history', routes })`；保留 `mode: 'history'`，不改 `src/main.js`、`src/App.vue`、视图组件，不引入额外依赖。

## 理解题

- [U1] 为什么 `src/main.js` 中要先 `Vue.use(VueRouter)` 并把 `router` 传给根实例，模板里才能使用 `<router-link>`、`<router-view>` 和 `$route`？
  - 关键点：Vue Router 3 以 Vue 2 插件形式安装；`Vue.use` 注册全局组件 `router-link`/`router-view` 并注入 `$router`/`$route`；根实例传入 `router` 后提供路由实例并启动初始导航。
- [U2] 本练习使用 `mode: 'history'` 时，访问 `/about` 的地址栏为什么没有 `#`？
  - 关键点：history 模式用 HTML5 History API（`pushState`/`replaceState` 等）管理路径；路由地址直接是普通 URL 路径；hash 模式才会在地址中使用 `#` 片段。

## 不检查

- 页面布局、配色、字体、导航样式与额外装饰。
- 本练习没有要求的额外路由、路由守卫、懒加载或服务器部署配置。
