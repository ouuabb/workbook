# 命名视图、RouterView 插槽与 meta 合并

对应线上知识卡：[ROUTER4-2.3 命名视图、RouterView 插槽与 meta 合并](https://cordis.234.wiki/cards/f4166e3d-1042-4d88-9533-ea74da860459)

## 本练习练什么

给 `/layout` 配置命名视图（default 与 sidebar），并观察父子 meta 的浅合并结果。

## 涉及文件

- `src/router/index.js（TODO）`
- `src/App.vue`
- `src/views/*.vue`

## 怎么运行

在仓库根目录执行：

```bash
npm install --prefix tracks/vue-router4
npm run ex -- vue-router4 named-views-slots-meta
```

只想换端口时加 `--port 5174`。

## TODO 位置

- src/router/index.js：把 `/layout` 的 `components` 补成 `{ default: MainView, sidebar: SidebarView }`。

## 完成标准（可观察结果）

- 访问 `/layout` 时页面同时显示主区域 MainView 和右侧 SidebarView。
- 访问 `/dashboard/profile` 时 `route.meta.title` 为“个人资料”，而 `route.matched[0].meta.title` 为“面板”。

## 理解题

做完后用文字回答下面的问题，不需要写进代码；验收时会检查你的回答。

- [U1] 为什么 `/layout` 要从 `component: MainView` 改成 `components: { default: MainView, sidebar: SidebarView }`？
- [U2] 访问 `/dashboard/profile` 时子路由的 `meta.title` 是“个人资料”，但父记录本身仍是“面板”，这是怎样得到的？
