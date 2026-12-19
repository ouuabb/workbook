# 验收单：router3-mode-meta-scroll-404

- 练习：`vue-router3/stages/05-meta-scroll/09-router3-mode-meta-scroll-404`
- 知识卡：ROUTER3-5.1 mode、meta、scroll 与 404
- 验收版本：1

## 必过项

- [B1] 点击“指南”后地址为 `/guide`，页面渲染指南页，“当前 meta.title”显示 `指南`，浏览器标签标题为 `指南 · Vue Router 3 练习`。
- [B2] 访问不存在的 `/missing` 时显示 404 页面（包含当前地址），“当前 meta.title”显示 `页面不存在`，浏览器标签标题为 `页面不存在 · Vue Router 3 练习`，当前 name 为 `not-found`。
- [C1] 只在 `src/router/index.js` 路由表末尾添加通配记录 `{ path: '*', name: 'not-found', component: NotFoundView, meta: { title: '页面不存在' } }`，并保持它在所有静态路由之后；不改 `mode: 'history'`、现有路由、`afterEach` 标题逻辑或视图组件。

## 理解题

- [U1] 为什么通配路由 `path: '*'` 必须放在路由表最后？
  - 关键点：路由按定义顺序匹配；`*` 能匹配任意未命中路径，若放在前面会先截获 `/guide`、`/` 等静态路由；放在最后才能只兜底未匹配地址。
- [U2] 页面浏览器标题是如何随路由变化的，为什么 404 记录也必须配置 `meta.title`？
  - 关键点：路由的 `afterEach` 钩子读取 `to.meta.title` 并写入 `document.title`；每条路由的 `meta` 来自其匹配记录；通配路由也要带 `meta.title`，命中它时标题才能显示“页面不存在”而不是默认标题。

## 不检查

- 404 页面的布局、配色、字体、回首页链接样式和装饰。
- 本练习没有要求的滚动行为改造、页面转场或服务器 404 响应配置。
