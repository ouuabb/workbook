# 验收单：meta-permission-dynamic

- 练习：`vue-router4/stages/05-meta-scroll/12-meta-permission-dynamic`
- 知识卡：ROUTER4-5.2 路由 meta 与权限、动态路由
- 验收版本：1

## 必过项

- [B1] 未点击“添加管理员路由”时访问 `/admin`，页面“当前 name”显示“未匹配”，`hasRoute('admin')` 为 `false`。
- [B2] 点击“添加管理员路由”后 `hasRoute('admin')` 显示 `true`；以访客身份访问 `/admin` 会跳到 `/login?redirect=/admin`，登录页显示 redirect 参数 `/admin`。
- [B3] 点击“切换角色”为 `admin` 后访问 `/admin` 能进入 AdminView；移除管理员路由后 `hasRoute('admin')` 变回 `false`。
- [C1] 只在 `src/router/index.js` 的 TODO 处用 `router.addRoute` 添加带 `meta: { requiresAuth: true, role: 'admin' }` 的 `/admin` 记录、用 `router.removeRoute('admin')` 移除，并在 `beforeEach` 中依据 `to.meta.requiresAuth` 与 `currentRole.value` 决定重定向到登录页或放行；保留现有路由与 `currentRole` 导出，不改 `App.vue` 和视图文件，不引入额外依赖。

## 理解题

- [U1] AdminView 已经在 `router/index.js` 里 import 了，为什么添加路由之前 `/admin` 仍匹配不到？
  - 关键点：import 只把组件加载到模块里，不等于注册路由记录；初始路由表没有 `/admin`，所以 `matched` 为空；`addRoute` 把记录加入路由器后路径才可匹配。
- [U2] 为什么移除管理员路由后，再访问 `/admin` 不再被守卫导向登录页，而是直接未匹配？
  - 关键点：移除后 `/admin` 没有任何路由记录，也就不带 `meta.requiresAuth`；`beforeEach` 检查的是目标路由的 meta，条件不成立便直接放行，随后因无匹配记录而显示未匹配。

## 不检查

- 页面布局、配色、字体、按钮和导航样式。
- 本练习没有要求的角色管理界面、持久化、登录接口或多个管理员路由。
