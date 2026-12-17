# history 模式部署、base、404、addRoutes 与动态路由

对应线上知识卡：[ROUTER3-5.2 history 模式部署、base、404、addRoutes 与动态路由](https://cordis.234.wiki/cards/30c8f1f9-54ff-429c-9502-1806631933de)

## 本练习练什么

在 history 模式下用 `router.addRoutes` 运行时追加报表路由，并把通配 404 放在动态追加列表的末尾，避免提前命中。

## 涉及文件

- `src/App.vue（TODO）`
- `src/router/index.js`
- `src/views/HomeView.vue`
- `src/views/ReportsView.vue`
- `src/views/NotFoundView.vue`

## 怎么运行

在仓库根目录执行：

```bash
npm install --prefix tracks/vue-router3
npm run ex -- vue-router3 router3-history-base-addroutes
```

## TODO 位置

- `src/App.vue`：补全 `loadReports`，调用 `this.$router.addRoutes([...])` 追加 `/reports` 路由和一条放在末尾的 `*` 404 路由，并把 `reportsLoaded` 设为 `true`。

## 完成标准（可观察结果）

- 初始导航区不显示“报表”入口，直接访问 `/reports` 也没有对应的报表页面；点击“加载报表路由”后才出现“报表”入口。
- 加载后进入 `/reports` 能看到报表页，访问 `/missing` 会显示 404。

## 理解题

做完后用文字回答下面的问题，不需要写进代码；验收时会检查你的回答。

- [U1] 为什么 404 通配路由必须跟在动态追加的 `/reports` 路由之后，而不能提前存在于路由表？
- [U2] 为什么初始状态访问 `/reports` 没有报表页，调用 `addRoutes` 后又可以访问？
