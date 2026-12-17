# 守卫参数 to/from/next 全解

对应线上知识卡：[ROUTER4-4.2 守卫参数 to/from/next 全解](https://cordis.234.wiki/cards/f6103005-fd31-483e-8217-22b980bd9a57)

## 本练习练什么

在 `beforeEach` 中读取 `to` 的 meta，用 `next({ name, query })` 做登录重定向。

## 涉及文件

- `src/router/index.js（TODO）`
- `src/App.vue`
- `src/views/HomeView.vue`
- `src/views/SecretView.vue`
- `src/views/LoginView.vue`

## 怎么运行

在仓库根目录执行：

```bash
npm install --prefix tracks/vue-router4
npm run ex -- vue-router4 guard-arguments
```

只想换端口时加 `--port 5174`。

## TODO 位置

- src/router/index.js：补全 `beforeEach((to, from, next) => ...)`，当 `to.meta.requiresAuth` 为真且 `loggedIn.value` 为假时，`next({ name: 'login', query: { redirect: to.fullPath } })`，否则 `next()`。

## 完成标准（可观察结果）

- 未登录时点“机密页 /secret”，地址跳到 `/login?redirect=/secret`，页面显示 redirect 参数。
- 点击“切换登录状态”后再点 /secret，能进入 SecretView。
- 已登录时访问 /login，也应该可以正常打开登录页（本练习不强制拦截）。

## 理解题

做完后用文字回答下面的问题，不需要写进代码；验收时会检查你的回答。

- [U1] 为什么未登录时要调用 `next({ name: 'login', query: { redirect: to.fullPath } })`，而不是 `next(false)` 或直接不调用 `next`？
- [U2] `redirect` 为什么使用 `to.fullPath` 而不是 `to.path`？
