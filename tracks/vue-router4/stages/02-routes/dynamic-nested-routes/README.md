# 动态路由与嵌套路由

对应线上知识卡：[ROUTER4-2.1 动态路由与嵌套路由](https://cordis.234.wiki/cards/36f970c9-3a64-4055-a0ac-06f9efe0e12f)

## 本练习练什么

补全 `/users/:id` 的子路由 `posts`，让动态参数和嵌套 RouterView 一起工作。

## 涉及文件

- `src/router/index.js（TODO）`
- `src/App.vue`
- `src/views/HomeView.vue`
- `src/views/UserView.vue`
- `src/views/UserPostsView.vue`

## 怎么运行

在仓库根目录执行：

```bash
npm install --prefix tracks/vue-router4
npm run ex -- vue-router4 dynamic-nested-routes
```

只想换端口时加 `--port 5174`。

## TODO 位置

- src/router/index.js：在 `/users/:id` 的 children 里添加 `{ path: 'posts', name: 'user-posts', component: UserPostsView }`。

## 完成标准（可观察结果）

- 访问 `/users/1` 显示用户详情和“还没有匹配到子路由”提示；访问 `/users/1/posts` 显示嵌套的 UserPostsView。
- 从 `/users/1/posts` 切到 `/users/2/posts` 时，页面上的用户 id 跟着变成 2（组件复用，参数更新）。

## 理解题

做完后用文字回答下面的问题，不需要写进代码；验收时会检查你的回答。

- [U1] 为什么子路由写成 `path: 'posts'`，而不是 `path: '/posts'`？
- [U2] `/users/1/posts` 切到 `/users/2/posts` 时，UserView 和 UserPostsView 没有重新创建，为什么页面上的 id 仍能更新？
