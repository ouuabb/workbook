# 阶段 09-router · 路由与守卫

> 参考版：把动态路由、嵌套路由、懒加载、三类守卫、meta、scroll 和 404 串起来。

## 逐文件导读

| 文件 | 对应知识点 | 先读什么 | 验收什么 |
| --- | --- | --- | --- |
| `index.js` | 路由对象、`createRouter`、动态/嵌套路由、懒加载、`meta`、三类守卫、`scrollBehavior`、404 | 先读文件顶部“最小路由对象”和“运行时 route 对象”，再读 `routes` | 能不看代码说出 `path` / `name` / `component` / `props` / `meta` 各自被谁读取 |
| `NotFoundView.vue` | 通配路由兜底、`useRoute()` 读取 `fullPath` | 模板里 `route.fullPath` 的用法 | 访问 `/foo/bar` 显示“页面不存在”，地址完整回显 |

## 本阶段读法

1. 第 1 遍：只读 `index.js` 开头的教学注释，建立“路由对象 / 运行时 route 对象 / 守卫链”三层概念。
2. 第 2 遍：逐条读 `routes`，对照地址栏逐个访问，注意 `props: true` 与 `beforeEnter` 各出现在哪条记录上。
3. 第 3 遍：读 `createRouter` 的 `history` 与 `scrollBehavior`，再读 `beforeEach` / `afterEach`。
4. 最后读 `NotFoundView.vue`：它只是一个普通页面，能被渲染完全靠最后那条通配记录。
5. 别跳过 `RequestDetailView.vue` 里的 `onBeforeRouteLeave`——三类守卫里只剩它不在这两个文件里。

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

