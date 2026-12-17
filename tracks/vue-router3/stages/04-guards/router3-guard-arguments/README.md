# 守卫参数 to/from/next 全解

对应线上知识卡：[ROUTER3-4.2 守卫参数 to/from/next 全解](https://cordis.234.wiki/cards/50be307d-fd1f-4a45-9708-26e2be3eb53c)

## 本练习练什么

在路由独享守卫中依据 `to.query` 选择 `next()` 放行、`next(false)` 取消、`next(location)` 重定向，并观察 `to`/`from`。

## 涉及文件

- `src/router/index.js（TODO）`
- `src/App.vue`
- `src/views/HomeView.vue`
- `src/views/PrivateView.vue`
- `src/views/DeniedView.vue`

## 怎么运行

在仓库根目录执行：

```bash
npm install --prefix tracks/vue-router3
npm run ex -- vue-router3 router3-guard-arguments
```

## TODO 位置

- `src/router/index.js`：把 `/private` 的 `beforeEnter` 中占位的 `next()` 改成：
  - `to.query.allow === '1'` 时 `next()`；
  - `to.query.allow === '0'` 时 `next('/denied')`，并在 query 带上 `from`；
  - 其余情况 `next(false)` 取消导航。

## 完成标准（可观察结果）

- 点击“允许进入”能进入 `/private?allow=1`。
- 点击“拒绝并重定向”会跳到 `/denied`，而不是 `/private?allow=0`。
- 点击“无参数访问”时地址栏停留在当前页，导航被取消。

## 理解题

做完后用文字回答下面的问题，不需要写进代码；验收时会检查你的回答。

- [U1] 为什么这里判断 `to.query.allow === '1'` 而不是判断 `to.query.allow` 是否为真？
- [U2] `next()`、`next(false)` 和 `next('/denied')` 对当前导航分别有什么作用？
