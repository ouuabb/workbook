# 安装 Vue Router 与路由表

对应线上知识卡：[ROUTER4-1.1 安装 Vue Router 与路由表](https://cordis.234.wiki/cards/14acc6f5-d24e-476a-b0d1-c06bf8f8d978)

## 本练习练什么

把 routes 路由表真正交给 createRouter，理解“路径 → 组件”的映射。

## 涉及文件

- `src/router/index.js（TODO）`
- `src/App.vue`
- `src/views/HomeView.vue`
- `src/views/AboutView.vue`

## 怎么运行

在仓库根目录执行：

```bash
npm install --prefix tracks/vue-router4
npm run ex -- vue-router4 install-router-table
```

只想换端口时加 `--port 5174`。

## TODO 位置

- src/router/index.js：createRouter 的 routes 选项目前是空数组，把上面的 routes 传进去。

## 完成标准（可观察结果）

- 访问 `/` 显示 HomeView，访问 `/about` 显示 AboutView，页面顶部的“当前路由”随之变化。
- 导航栏点击“关于”后，页面显示 `name: about`，`matched.length` 为 1。

## 理解题

做完后用文字回答下面的问题，不需要写进代码；验收时会检查你的回答。

- [U1] 路由表 `routes` 已经在文件里定义，但 `createRouter` 的 `routes` 传入空数组时为什么两个地址都匹配不到组件？
- [U2] 为什么访问 `/about` 时 `matched.length` 是 1，而不是 2？
