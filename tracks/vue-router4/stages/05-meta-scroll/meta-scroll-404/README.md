# meta、scrollBehavior 与 404

对应线上知识卡：[ROUTER4-5.1 meta、scrollBehavior 与 404](https://cordis.234.wiki/cards/598c1beb-2bd4-496a-8a76-08ec04cfadcb)

## 本练习练什么

用 `meta.title` + `afterEach` 更新文档标题，并用 `/:pathMatch(.*)*` 兜底 404 页面。

## 涉及文件

- `src/router/index.js（TODO）`
- `src/App.vue`
- `src/views/HomeView.vue`
- `src/views/GuideView.vue`
- `src/views/NotFoundView.vue`

## 怎么运行

在仓库根目录执行：

```bash
npm install --prefix tracks/vue-router4
npm run ex -- vue-router4 meta-scroll-404
```

只想换端口时加 `--port 5174`。

## TODO 位置

- src/router/index.js：添加末尾兜底路由 `{ path: '/:pathMatch(.*)*', name: 'not-found', component: NotFoundView, meta: { title: '页面不存在' } }`。
- src/router/index.js：在 TODO 处添加 `router.afterEach((to) => { document.title = (to.meta.title ?? '默认标题') + ' · Router 练习' })`。

## 完成标准（可观察结果）

- 访问 `/guide` 时浏览器标签页标题变成“指南 · Router 练习”。
- 访问任意不存在的地址（如 `/nope/123`）显示 NotFoundView，`route.name` 为 `not-found`，标题为“页面不存在 · Router 练习”。
- NotFoundView 显示用户实际访问的完整路径。

## 理解题

做完后用文字回答下面的问题，不需要写进代码；验收时会检查你的回答。

- [U1] 兜底路由为什么写成 `path: '/:pathMatch(.*)*'`，而不是 `path: '/:path'` 或 `path: '*'`？
- [U2] 为什么在 `afterEach` 里更新 `document.title`，而不是在 `beforeEach` 里更新？
