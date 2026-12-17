# 命名视图、嵌套 RouterView 与组件复用

对应线上知识卡：[ROUTER3-2.2 命名视图、嵌套 RouterView 与组件复用](https://cordis.234.wiki/cards/3129f6ba-ec1f-472b-bc23-c44b9420ac90)

## 本练习练什么

用路由记录的 `components` 同时填满默认、`sidebar`、`footer` 三个出口，并在设置页里嵌套子路由出口。

## 涉及文件

- `src/router/index.js（TODO）`
- `src/App.vue`
- `src/views/HomeView.vue`
- `src/views/LayoutView.vue`
- `src/views/SidebarView.vue`
- `src/views/FooterView.vue`
- `src/views/SettingsView.vue`
- `src/views/SettingsGeneralView.vue`

## 怎么运行

在仓库根目录执行：

```bash
npm install --prefix tracks/vue-router3
npm run ex -- vue-router3 router3-named-views-reuse
```

## TODO 位置

- `src/router/index.js`：
  - 在 `/layout` 的 `components` 中补齐 `sidebar: SidebarView` 与 `footer: FooterView`；
  - 在 `/settings` 的 `children` 中添加相对子路由 `general`（name 为 `settings-general`，组件为 `SettingsGeneralView`）。

## 完成标准（可观察结果）

- 访问 `/layout` 时同层同时出现主区域、侧边栏和底栏。
- 访问 `/settings/general` 时内容渲染在设置页自己的 `<router-view>` 中。

## 理解题

做完后用文字回答下面的问题，不需要写进代码；验收时会检查你的回答。

- [U1] 为什么 `/layout` 要用 `components` 对象而不是 `component`？
- [U2] 为什么 `/settings/general` 的“通用设置”出现在 `SettingsView` 内部，而不是直接替换掉页面上方的“设置”？
