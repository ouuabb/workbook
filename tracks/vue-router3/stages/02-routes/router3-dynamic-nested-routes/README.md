# 动态路由与嵌套路由

对应线上知识卡：[ROUTER3-2.1 动态路由与嵌套路由](https://cordis.234.wiki/cards/ad58b966-c581-40aa-b258-5c1d30022ed5)

## 本练习练什么

在父路由组件里放 `<router-view>`，并用相对 `path` 增加子路由，同时观察动态段参数变化时组件复用。

## 涉及文件

- `src/router/index.js（TODO）`
- `src/App.vue`
- `src/views/HomeView.vue`
- `src/views/UserView.vue`
- `src/views/UserPostsView.vue`

## 怎么运行

在仓库根目录执行：

```bash
npm install --prefix tracks/vue-router3
npm run ex -- vue-router3 router3-dynamic-nested-routes
```

## TODO 位置

- `src/router/index.js`：在 `/users/:id` 的 `children` 中添加相对路径 `posts` 的子路由（name 为 `user-posts`，组件为 `UserPostsView`），注意不要写前导 `/`。

## 完成标准（可观察结果）

- 访问 `/users/1/posts` 时页面同时显示“用户 1”和子路由“用户 1 的帖子”。
- 从 `/users/1` 点击到 `/users/2` 时地址栏参数变化，页面显示用户 2，页面上的“组件实例编号”保持不变（实例被复用，不重新创建）。

## 理解题

做完后用文字回答下面的问题，不需要写进代码；验收时会检查你的回答。

- [U1] 为什么子路由 `path` 写成 `posts` 而不是 `/posts`？
- [U2] 从 `/users/1` 切到 `/users/2` 时组件实例被复用，为什么页面上的用户编号仍能从 1 更新为 2？
