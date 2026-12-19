# 验收单：install-router-table

- 练习：`vue-router4/stages/01-start/01-install-router-table`
- 知识卡：ROUTER4-1.1 安装 Vue Router 与路由表
- 验收版本：1

## 必过项

- [B1] 访问 `/` 时显示 HomeView，“当前路径”为 `/`，“匹配记录 name”为 `home`，`matched.length` 为 1。
- [B2] 访问 `/about` 或点击导航“关于”后显示 AboutView，“当前路径”为 `/about`，“匹配记录 name”为 `about`，`matched.length` 为 1。
- [B3] 通过导航链接在 `/` 与 `/about` 之间切换时，`RouterView` 渲染的视图和顶部当前路由信息同步变化。
- [C1] 只在 `src/router/index.js` 的 TODO 处把现有 `routes` 传给 `createRouter` 的 `routes` 选项；保留两条路由记录及其组件映射，不改 `src/App.vue`、入口或视图文件，不引入额外依赖。

## 理解题

- [U1] 路由表 `routes` 已经在文件里定义，但 `createRouter` 的 `routes` 传入空数组时为什么两个地址都匹配不到组件？
  - 关键点：路由记录只有传给 `createRouter` 才会注册；空数组等于没有记录；没有匹配记录就不会渲染组件，`matched` 也为空。
- [U2] 为什么访问 `/about` 时 `matched.length` 是 1，而不是 2？
  - 关键点：`matched` 记录当前路径逐层命中的路由记录；本练习两条记录都是顶层平级路由，没有父子嵌套，`/about` 只命中一条。

## 不检查

- 页面布局、配色、字体、导航装饰和按钮样式。
- 本练习没有要求的动态路由、嵌套路由、守卫、重定向或额外依赖。
