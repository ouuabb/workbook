# 验收单：named-views-slots-meta

- 练习：`vue-router4/stages/02-routes/05-named-views-slots-meta`
- 知识卡：ROUTER4-2.3 命名视图、RouterView 插槽与 meta 合并
- 验收版本：1

## 必过项

- [B1] 访问 `/layout` 时页面同时显示默认视图 MainView 和右侧命名视图 SidebarView。
- [B2] 访问 `/dashboard/profile` 时页面“route.meta.title”为“个人资料”，`matched 各记录 meta.title` 显示 `面板 → 个人资料`。
- [B3] 访问 `/dashboard/profile` 时 `route.meta.requiresAuth` 仍为 `false`，说明父记录的 meta 字段被保留。
- [C1] 只在 `src/router/index.js` 的 TODO 处把 `/layout` 记录改成 `components: { default: MainView, sidebar: SidebarView }`；保留 `/dashboard` 与 `profile` 的既有 meta 和组件，不改 `App.vue` 与视图文件，不引入额外依赖。

## 理解题

- [U1] 为什么 `/layout` 要从 `component: MainView` 改成 `components: { default: MainView, sidebar: SidebarView }`？
  - 关键点：`component` 只对应默认视图，无法同时填满布局里的两个 `RouterView`；命名视图用 `components` 按名称分别指定，`<RouterView name="sidebar" />` 才会渲染 `sidebar` 对应的组件。
- [U2] 访问 `/dashboard/profile` 时子路由的 `meta.title` 是“个人资料”，但父记录本身仍是“面板”，这是怎样得到的？
  - 关键点：`route.meta` 是当前匹配链上各记录 meta 的浅合并，子记录同名键覆盖父记录；`route.matched[0].meta` 仍指向父记录自己的 meta，所以还是“面板”。

## 不检查

- 页面布局、配色、字体、侧栏宽度和额外装饰。
- 本练习没有要求的权限守卫、懒加载、动态路由或额外依赖。
