# 编程式导航与懒加载

对应线上知识卡：[ROUTER4-3.1 编程式导航与懒加载](https://cordis.234.wiki/cards/bbea48c6-1d89-4400-ab72-95f2a5cb0145)

## 本练习练什么

用 `router.push` / `router.replace` 切换页面，并把 `/about` 改成动态 import 懒加载。

## 涉及文件

- `src/router/index.js（TODO）`
- `src/App.vue（TODO）`
- `src/views/HomeView.vue`
- `src/views/AboutView.vue`

## 怎么运行

在仓库根目录执行：

```bash
npm install --prefix tracks/vue-router4
npm run ex -- vue-router4 programmatic-lazy-loading
```

只想换端口时加 `--port 5174`。

## TODO 位置

- src/App.vue：给 `goByPush` 补 `router.push('/about')`，给 `goByReplace` 补 `router.replace({ name: 'about' })`。
- src/router/index.js：把 AboutView 的静态 import 换成 `component: () => import('../views/AboutView.vue')` 懒加载。

## 完成标准（可观察结果）

- 点击 push 按钮后页面切到 /about，`history.length` 增加。
- 点击 replace 按钮后页面切到 /about，不新增历史记录。
- 浏览器 Network 面板里，首次进入 /about 时才加载 AboutView 对应的 chunk。

## 理解题

做完后用文字回答下面的问题，不需要写进代码；验收时会检查你的回答。

- [U1] `router.push('/about')` 与 `router.replace({ name: 'about' })` 都能到 AboutView，为什么前者让 `history.length` 增加、后者不增加？
- [U2] 为什么把 AboutView 的静态 import 改成 `component: () => import('../views/AboutView.vue')` 后，只在访问 `/about` 时才加载该组件？
