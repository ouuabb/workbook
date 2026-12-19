# 验收单：programmatic-lazy-loading

- 练习：`vue-router4/stages/03-navigation/06-programmatic-lazy-loading`
- 知识卡：ROUTER4-3.1 编程式导航与懒加载
- 验收版本：1

## 必过项

- [B1] 在首页点击“push 到 /about”后页面切到 AboutView，当前路径为 `/about`，“history.length 快照”比点击前增加。
- [B2] 在首页点击“replace 到 /about”后页面切到 AboutView，当前路径为 `/about`，“history.length 快照”不因这次导航增加。
- [B3] 打开首页时 Network 面板未请求 AboutView 对应 chunk；首次进入 `/about` 后才出现该 chunk 的加载请求。
- [C1] 只在 `src/App.vue` 的 TODO 处用 `router.push` 与 `router.replace` 补全两个函数并刷新历史长度快照，只在 `src/router/index.js` 把 AboutView 的静态 import 改成路由记录中的动态 import；路由表其他记录和视图文件不改，不引入额外依赖。

## 理解题

- [U1] `router.push('/about')` 与 `router.replace({ name: 'about' })` 都能到 AboutView，为什么前者让 `history.length` 增加、后者不增加？
  - 关键点：push 新增一条历史记录；replace 替换当前历史记录，不新增条目。
- [U2] 为什么把 AboutView 的静态 import 改成 `component: () => import('../views/AboutView.vue')` 后，只在访问 `/about` 时才加载该组件？
  - 关键点：静态 import 会随入口一起打包并立即加载；动态 import 让构建工具拆出独立 chunk，路由在导航需要渲染该记录时才调用函数加载模块。

## 不检查

- 页面布局、配色、字体和按钮样式。
- 本练习没有要求的守卫、重定向、404 或额外依赖。
