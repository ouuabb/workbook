# 三类守卫

对应线上知识卡：[ROUTER3-4.1 三类守卫](https://cordis.234.wiki/cards/be240d87-dc3d-4955-bfbf-c23c9706e0e0)

## 本练习练什么

在全局守卫、路由独享 `beforeEnter`、组件内守卫中记录执行顺序，理解三类守卫各自挂在哪里。

## 涉及文件

- `src/router/index.js（TODO）`
- `src/guardLog.js`
- `src/App.vue`
- `src/views/HomeView.vue`
- `src/views/GuardedView.vue`

## 怎么运行

在仓库根目录执行：

```bash
npm install --prefix tracks/vue-router3
npm run ex -- vue-router3 router3-guard-types
```

## TODO 位置

- `src/router/index.js`：补全全局 `router.beforeEach` 守卫，把 `from.fullPath` 到 `to.fullPath` 的字符串追加进 `guardLog`，并必须调用 `next()`。

## 完成标准（可观察结果）

- 从首页进入 `/guarded` 时，页面执行日志依次出现全局、路由独享、组件内守卫记录。
- 离开 `/guarded` 回到首页时，能看到全局守卫与组件内离开守卫记录。

## 理解题

做完后用文字回答下面的问题，不需要写进代码；验收时会检查你的回答。

- [U1] 为什么进入 `/guarded` 时的记录顺序是全局、路由独享、组件内，而离开时先看到全局和组件内离开守卫？
- [U2] 如果全局 `beforeEach` 忘记调用 `next()`，页面会发生什么？
