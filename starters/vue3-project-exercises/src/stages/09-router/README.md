# 阶段 09-router · 路由与守卫

> 练习版：把动态路由、嵌套路由、懒加载、三类守卫、meta、scroll 和 404 串起来。

## 先读

- `src/stages/09-router/index.js`
- `src/stages/09-router/NotFoundView.vue`
- `src/stages/04-detail/RequestDetailView.vue`（组件内守卫）

## 本阶段文件导览

| 文件 | 角色 | 本阶段要做什么 |
| --- | --- | --- |
| `index.js` | 路由表（已给）+ 4 处 TODO：`beforeEnter`、`beforeEach`、`afterEach`、`scrollBehavior` | **主战场** |
| `NotFoundView.vue` | 404 页，显示 `route.fullPath` | 读，不改 |
| `../04-detail/RequestDetailView.vue` | `onBeforeRouteLeave` 组件内守卫 | 阶段 04 完成 |
| `../02-workbench/HomeView.vue` | `watchEffect` 动态标题 | 阶段 02 完成 |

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

- [ ] `collection-detail` 的 `beforeEnter`：集合不存在时回集合列表
- [ ] `router.beforeEach`：`request-detail` 校验集合与请求是否存在，分别重定向
- [ ] `router.afterEach`：按 `meta.title` 设置 `document.title`
- [ ] `scrollBehavior`：`savedPosition` → `to.hash` → `{ top: 0 }` 三个分支
- [ ] 保留通配路由，确认 404 显示完整地址
- [ ] 说明三类守卫的返回值（`true` / `undefined` / `false` / 路由地址）

## 完成标准

- [ ] 访问 `/collections/不存在的id` 被重定向到 `/collections`，控制台无报错。
- [ ] 请求详情对应的集合/请求被删后再刷新，会被送回集合列表或集合详情。
- [ ] 每个页面切换后标签标题是“页面名 · API 调试台”；工作台改 URL 后标题跟着变。
- [ ] 长页面滚到底后点导航回顶部；浏览器后退恢复原滚动位置。
- [ ] `/settings` 自动变成 `/settings/general`，只渲染一次外层布局。
- [ ] 三类守卫各能举一个实际触发场景。
- [ ] 守卫只校验数据是否存在，没有做登录鉴权。

## 如何自测

1. 手改 URL 里的 id，观察重定向。
2. 两个标签页：一个删集合，另一个刷新详情。
3. 逐页看标签标题；回工作台改 URL 再看。
4. 长列表页滚到底，点导航再后退。
5. 访问 `/settings`、`/settings/data`、`/no-such`。

完整任务边界见 `docs/stages.md`；不要把参考版直接复制进本项目。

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

