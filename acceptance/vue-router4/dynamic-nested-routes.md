# 验收单：dynamic-nested-routes

- 练习：`vue-router4/stages/02-routes/03-dynamic-nested-routes`
- 知识卡：ROUTER4-2.1 动态路由与嵌套路由
- 验收版本：1

## 必过项

- [B1] 访问 `/users/1` 时页面显示“用户：1”，并在用户区域显示“还没有匹配到子路由”的提示。
- [B2] 访问 `/users/1/posts` 时页面同时显示父级用户信息“用户：1”和嵌套子区域“用户 1 的帖子”，当前 name 为 `user-posts`。
- [B3] 从 `/users/1/posts` 切换到 `/users/2/posts` 时，父级用户 id 和子区域显示的 id 都变成 2，页面未出现空白。
- [C1] 只在 `src/router/index.js` 的 `/users/:id` 记录 `children` 中添加 `posts` 子路由并指向 UserPostsView；父路由路径、动态参数和其他路由保持不变，不改 App 与视图文件，不引入额外依赖。

## 理解题

- [U1] 为什么子路由写成 `path: 'posts'`，而不是 `path: '/posts'`？
  - 关键点：子路由的相对路径会拼在父路径 `/users/:id` 后形成 `/users/:id/posts`；以 `/` 开头会被当成根路径，不再嵌套在用户路由下。
- [U2] `/users/1/posts` 切到 `/users/2/posts` 时，UserView 和 UserPostsView 没有重新创建，为什么页面上的 id 仍能更新？
  - 关键点：两条地址命中同一条路由记录，组件被复用；动态参数变化后 `route.params` 是响应式的，模板读取它就会更新。

## 不检查

- 页面布局、配色、字体和导航样式。
- 本练习没有要求的守卫、路由 meta、props 传参、重定向或额外依赖。
