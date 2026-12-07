# 阶段 09-router · 路由与守卫

> 参考版：把动态路由、嵌套路由、懒加载、三类守卫、meta、scroll 和 404 串起来。

## 先读

- `index.js`
- `NotFoundView.vue`

## 关键知识点

- 动态路由
- 嵌套路由
- beforeEnter
- beforeEach
- afterEach
- scrollBehavior
- 404

## 对应 zx 笔记

- [Vue Router 官方文档](https://router.vuejs.org/zh/)
- [动态路由](https://router.vuejs.org/zh/guide/essentials/dynamic-matching.html)
- [导航守卫](https://router.vuejs.org/zh/guide/advanced/navigation-guards.html)

## 本阶段必须完成

- [ ] 补请求存在校验
- [ ] 补页面标题
- [ ] 补滚动与 404

## 验收

按上面的任务逐项运行，确认页面可操作、控制台无报错，再进入下一阶段。

本阶段代码都在本目录；入口文件 `src/main.js` 和样式 `src/styles.css` 保持根目录。

## 知识卡片（会在后续文件重复出现）

> 重复不是复制粘贴错误，是复习。第一次没记住，就在下一个文件里再读一遍。

**动态路由**

- `/collections/:collectionId/requests/:requestId` 里的冒号段是参数。
- 参数从 `route.params` 或 props 读；参数变化时组件不会自动重建。

**嵌套路由**

- 父路由只负责布局和 `RouterView`，子路由渲染到父级的第二个 `RouterView`。
- 设置页的 general/data 就是嵌套路由。

**三类守卫**

- 全局 `beforeEach`：每次跳转都检查。
- 路由独享 `beforeEnter`：只守一条路由。
- 组件内 `onBeforeRouteLeave`：离开当前组件时检查未保存修改。
- 返回 `false` 取消导航；返回路由地址表示重定向。

**懒加载、meta、scroll、404**

- 路由组件用 `() => import(...)` 按需加载。
- meta 放标题等静态信息；afterEach 统一改 `document.title`。
- scrollBehavior 处理前进后退、hash 和回顶部。
- 最后一条通配路由负责 404。

