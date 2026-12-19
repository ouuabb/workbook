# 验收单：create-router-history

- 练习：`vue-router4/stages/01-start/02-create-router-history`
- 知识卡：ROUTER4-1.2 createRouter 与 history 模式
- 验收版本：1

## 必过项

- [B1] 访问 `/guide` 时地址栏显示 `/guide`，不再带 `#`，页面“location.hash”显示 `（空）`。
- [B2] 从首页点击“指南”后地址变为 `/guide`，页面显示 GuideView 的“当前是 history 模式，路径是 /guide。”
- [B3] 在 `/guide` 与 `/` 之间点击导航切换时路径正常变化，且每次地址栏都不出现 hash 片段。
- [C1] 只在 `src/router/index.js` 把 `createWebHashHistory()` 换成 `createWebHistory(import.meta.env.BASE_URL)`；保留原有路由表、组件和入口，不改 `src/App.vue` 与视图文件，不引入额外依赖。

## 理解题

- [U1] 为什么同样的 `/guide` 路由，用 hash 模式时地址栏是 `/#/guide`，用 history 模式时是 `/guide`？
  - 关键点：hash 模式通过 URL `#` 后的片段记录路由，路径部分始终是首页；history 模式用 History API 修改真实路径，不带 `#`。
- [U2] 为什么改成 history 模式后 `window.location.hash` 是空的？
  - 关键点：history 模式把路由路径放在 pathname；只有 URL 中出现 `#` 片段时 `location.hash` 才有值；路由切换没有写入 hash。

## 不检查

- 页面布局、配色、字体和导航装饰。
- 本练习没有要求的服务器部署配置、base 配置、守卫或 404 兜底路由。
