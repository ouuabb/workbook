# 路由 meta 与权限、动态路由

对应线上知识卡：[ROUTER4-5.2 路由 meta 与权限、动态路由](https://cordis.234.wiki/cards/3c517207-3e6e-48aa-9ce0-49c4805bbd0c)

## 本练习练什么

用 `addRoute`/`removeRoute` 动态增删管理员路由，并用 `meta.role` 做权限守卫。

## 涉及文件

- `src/router/index.js（TODO）`
- `src/App.vue`
- `src/views/HomeView.vue`
- `src/views/LoginView.vue`
- `src/views/AdminView.vue`

## 怎么运行

在仓库根目录执行：

```bash
npm install --prefix tracks/vue-router4
npm run ex -- vue-router4 meta-permission-dynamic
```

只想换端口时加 `--port 5174`。

## TODO 位置

- src/router/index.js：补全 `addAdminRoute()`（`router.addRoute({ path: '/admin', name: 'admin', component: AdminView, meta: { requiresAuth: true, role: 'admin' } })`）和 `removeAdminRoute()`（`router.removeRoute('admin')`）。
- src/router/index.js：在 `beforeEach` 中检查 `to.meta.requiresAuth` 与 `to.meta.role`：不满足时 `next({ name: 'login', query: { redirect: to.fullPath } })`，否则 `next()`。

## 完成标准（可观察结果）

- 未点“添加管理员路由”时访问 `/admin` 不会被任何路由匹配（页面显示 name 未匹配）。
- 点击“添加管理员路由”后，`hasRoute('admin')` 显示 true；未以管理员身份访问 /admin 会跳到登录页并带 redirect 参数。
- 切换为管理员后再访问 /admin 可进入；移除管理员路由后 hasRoute 变回 false。

## 理解题

做完后在 [理解题.md](理解题.md) 中用文字回答下面的问题；验收时会检查你的回答。
