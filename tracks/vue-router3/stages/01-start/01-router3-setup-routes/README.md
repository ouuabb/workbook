# Vue Router 3 安装与路由表

对应线上知识卡：[ROUTER3-1.1 安装与路由表](https://cordis.234.wiki/cards/59372d50-9682-40fa-9ce1-771f036f9a4d)

## 本练习练什么

把 Vue 2 的 routes 路由表真正交给 `new VueRouter()`，并确认 `Vue.use(VueRouter)` 与 `mode: 'history'` 下的地址栏表现。

## 涉及文件

- `src/router/index.js（TODO）`
- `src/main.js`
- `src/App.vue`
- `src/views/HomeView.vue`
- `src/views/AboutView.vue`

## 怎么运行

在仓库根目录执行：

```bash
npm install --prefix tracks/vue-router3
npm run ex -- vue-router3 router3-setup-routes
```

## TODO 位置

- `src/router/index.js`：把已经定义的 `routes` 传给 `new VueRouter({ mode: 'history', routes })`，当前占位传的是空数组。

## 完成标准（可观察结果）

- 访问 `/` 时页面渲染首页，路径显示 `/` 且没有 `#`。
- 点击“关于”进入 `/about`，页面渲染关于页，`$route.name` 为 `about`。

## 理解题

做完后在 [理解题.md](理解题.md) 中用文字回答下面的问题；验收时会检查你的回答。
