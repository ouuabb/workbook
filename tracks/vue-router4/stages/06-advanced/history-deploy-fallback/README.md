# history 部署、base、404、重定向、alias 与导航失败回退

对应线上知识卡：[ROUTER4-6.3 history 部署、base、404、重定向、alias 与导航失败回退](https://cordis.234.wiki/cards/29c0972d-1fc8-426f-bf5d-812422179855)

## 本练习练什么

配置 `/new` 的 alias、`/go` 的 redirect 和 catch-all 404，观察三者在地址栏与匹配记录上的差异。

## 涉及文件

- `src/router/index.js（TODO）`
- `src/App.vue`
- `src/views/*.vue`

## 怎么运行

在仓库根目录执行：

```bash
npm install --prefix tracks/vue-router4
npm run ex -- vue-router4 history-deploy-fallback
```

只想换端口时加 `--port 5174`。

## TODO 位置

- src/router/index.js：给 `/new` 记录加 `alias: ['/old', '/legacy']`。
- src/router/index.js：给 `/go` 记录加 `redirect: '/new'`（去掉组件）。
- src/router/index.js：在路由表末尾添加 catch-all 404：`{ path: '/:pathMatch(.*)*', name: 'not-found', component: NotFoundView }`。

## 完成标准（可观察结果）

- 访问 `/old` 或 `/legacy` 显示 NewView，地址栏保持 alias 路径，`route.name` 为 `new`。
- 访问 `/go` 后地址栏变成 `/new`，`route.name` 为 `new`。
- 访问 `/missing/path` 显示 NotFoundView，`route.name` 为 `not-found`。

## 理解题

做完后用文字回答下面的问题，不需要写进代码；验收时会检查你的回答。

- [U1] `/old` 配成 alias、`/go` 配成 redirect，为什么两者的地址栏和命中 name 表现不同？
- [U2] 为什么末尾要加 `/:pathMatch(.*)*` 的 catch-all 路由？没有它时访问 `/missing/path` 会怎样？
