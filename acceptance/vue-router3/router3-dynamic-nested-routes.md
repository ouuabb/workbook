# 验收单：router3-dynamic-nested-routes

- 练习：`vue-router3/stages/02-routes/03-router3-dynamic-nested-routes`
- 知识卡：ROUTER3-2.1 动态路由与嵌套路由
- 验收版本：1

## 必过项

- [B1] 访问 `/users/1/posts` 时页面显示“用户 1”，并在 `UserView` 的子路由出口中同时显示“用户 1 的帖子”，当前 name 为 `user-posts`。
- [B2] 从 `/users/1` 点击“用户 2”后地址变为 `/users/2`，页面显示“用户 2”，且页面上的“组件实例编号”保持不变（`UserView` 实例被复用而不重新创建）。
- [C1] 只在 `src/router/index.js` 的 `/users/:id` 的 `children` 中添加子路由：相对路径 `posts`（不写前导 `/`）、`name: 'user-posts'`、组件 `UserPostsView`；保留父级 `props: true` 和 `UserView` 内的 `<router-view>`，不改其他文件。

## 理解题

- [U1] 为什么子路由 `path` 写成 `posts` 而不是 `/posts`？
  - 关键点：相对路径会拼接到父路径 `/users/:id` 后得到 `/users/:id/posts`；前导斜杠表示从根路径开始，会变成 `/posts`，不再位于父路径下。
- [U2] 从 `/users/1` 切到 `/users/2` 时组件实例被复用，为什么页面上的用户编号仍能从 1 更新为 2？
  - 关键点：两个地址匹配同一路由记录，Vue Router 复用同一组件实例而不销毁重建；`props: true` 会把新的路由参数作为 props 传入，触发组件响应式更新（使用 `$route.params` 时同样可响应）。

## 不检查

- 页面布局、配色、字体、导航样式和装饰。
- 本练习没有要求帖子的数据加载、帖子详情或额外的参数校验。
