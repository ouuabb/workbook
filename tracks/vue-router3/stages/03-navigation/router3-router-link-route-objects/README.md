# RouterLink 与 $router/$route 对象

对应线上知识卡：[ROUTER3-3.2 RouterLink 与 $router/$route 对象](https://cordis.234.wiki/cards/c9abd361-d02d-4e8b-b07f-7aba8116cdb7)

## 本练习练什么

用 `<router-link>` 对象写法和作用域插槽自定义激活样式，同时读取只读的 `$route` 与主动跳转的 `$router`。

## 涉及文件

- `src/App.vue（TODO）`
- `src/router/index.js`
- `src/views/HomeView.vue`
- `src/views/CollectionDetailView.vue`

## 怎么运行

在仓库根目录执行：

```bash
npm install --prefix tracks/vue-router3
npm run ex -- vue-router3 router3-router-link-route-objects
```

## TODO 位置

- `src/App.vue`：补全自定义 `router-link` 的作用域插槽内容，渲染一个 `<a>`，绑定 `:href="href"` 与 `@click="navigate"`，并在 `isActive` 时加上 `on` 类名。

## 完成标准（可观察结果）

- 导航区的“集合详情”使用命名路由对象且自动带上参数。
- 点击自定义链接能切换路由不刷新整页，激活时 `<a>` 出现 `on` 类名。
- 页面实时显示 `$route.path`、`params`、`query` 与 `matched.length`。

## 理解题

做完后用文字回答下面的问题，不需要写进代码；验收时会检查你的回答。

- [U1] `$router` 和 `$route` 分别是什么，职责有什么区别？
- [U2] 为什么自定义链接要用 `custom` 和 `v-slot="{ href, navigate, isActive }"`？
