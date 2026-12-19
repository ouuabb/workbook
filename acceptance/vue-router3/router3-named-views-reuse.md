# 验收单：router3-named-views-reuse

- 练习：`vue-router3/stages/02-routes/04-router3-named-views-reuse`
- 知识卡：ROUTER3-2.2 命名视图、嵌套 RouterView 与组件复用
- 验收版本：1

## 必过项

- [B1] 访问 `/layout` 时，同一页面同时显示“主内容区”“侧边栏”和“底栏”三个区域的内容。
- [B2] 访问 `/settings/general` 时页面同时显示“设置”和“通用设置”，且“通用设置”渲染在设置页自己的 `<router-view>` 内，当前 name 为 `settings-general`。
- [C1] 只修改 `src/router/index.js`：在 `/layout` 的 `components` 中补 `sidebar: SidebarView` 和 `footer: FooterView`，在 `/settings` 的 `children` 中添加相对路径 `general`（`name: 'settings-general'`、组件 `SettingsGeneralView`，不写前导 `/`）；不改 `App.vue`、各视图和 `main.js`。

## 理解题

- [U1] 为什么 `/layout` 要用 `components` 对象而不是 `component`？
  - 关键点：一个路由层级可以同时渲染多个命名视图；`components` 的键对应 `<router-view name="...">` 的 `name`，`default` 对应无 `name` 的出口；`component` 只能指定单个默认视图。
- [U2] 为什么 `/settings/general` 的“通用设置”出现在 `SettingsView` 内部，而不是直接替换掉页面上方的“设置”？
  - 关键点：这是嵌套路由，`general` 是 `settings` 的子记录；父记录先匹配并渲染 `SettingsView` 到 App 的根路由出口，子记录组件再渲染到父组件内部的 `<router-view>`；匹配记录 `matched` 包含父子两层。

## 不检查

- 三出口的排列顺序、布局、配色、字体和装饰样式。
- 本练习没有要求额外设置子页、动画过渡或组件复用测试。
