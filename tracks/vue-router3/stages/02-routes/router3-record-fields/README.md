# Vue Router 3 路由记录字段全解

对应线上知识卡：[ROUTER3-1.2 路由记录字段全解](https://cordis.234.wiki/cards/5b9caa49-bfe8-461a-9b54-99948cda7e01)

## 本练习练什么

在一条动态路由上使用 `props`、`meta`、`alias` 与 `redirect`，理解路由记录字段各管什么。

## 涉及文件

- `src/router/index.js（TODO）`
- `src/App.vue`
- `src/views/HomeView.vue`
- `src/views/ProfileView.vue`
- `src/views/NotFoundView.vue`

## 怎么运行

在仓库根目录执行：

```bash
npm install --prefix tracks/vue-router3
npm run ex -- vue-router3 router3-record-fields
```

## TODO 位置

- `src/router/index.js`：
  - 给 `profile` 路由补上 `props: true` 与 `meta: { title: '资料' }`；
  - 补一条 `/old` 到首页的 `redirect` 记录；
  - 给首页补上 `alias: '/legacy'`。

## 完成标准（可观察结果）

- 访问 `/profile/7` 时组件通过 prop 收到 `id` 并显示，页面面板中 `$route.meta.title` 显示“资料”（本练习不设置 `document.title`）。
- 访问 `/old` 后地址栏变为 `/`；访问 `/legacy` 地址栏仍是 `/legacy`，但渲染首页。

## 理解题

做完后用文字回答下面的问题，不需要写进代码；验收时会检查你的回答。

- [U1] `/old` 与 `/legacy` 最终都显示首页，为什么一个会改写地址栏、一个不会？
- [U2] 给 `profile` 路由配置 `props: true` 后，`ProfileView` 的 `id` 是从哪里来的，这样写有什么好处？
