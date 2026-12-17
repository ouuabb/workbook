# 三类路由守卫

对应线上知识卡：[ROUTER4-4.1 三类路由守卫](https://cordis.234.wiki/cards/1061a76e-fc78-4902-a4f6-ac5496b5cf85)

## 本练习练什么

注册 `beforeEach`、`beforeResolve`、`afterEach` 三个全局守卫，观察它们的执行顺序。

## 涉及文件

- `src/router/index.js（TODO）`
- `src/App.vue`
- `src/views/HomeView.vue`
- `src/views/AboutView.vue`

## 怎么运行

在仓库根目录执行：

```bash
npm install --prefix tracks/vue-router4
npm run ex -- vue-router4 guard-types
```

只想换端口时加 `--port 5174`。

## TODO 位置

- src/router/index.js：在 TODO 处分别用 `router.beforeEach`、`router.beforeResolve`、`router.afterEach` 向 `guardLog` 追加 `beforeEach -> 路径`、`beforeResolve -> 路径`、`afterEach -> 路径`。

## 完成标准（可观察结果）

- 点击导航后，页面“守卫日志”按 beforeEach → beforeResolve → afterEach 的顺序追加三条记录。
- 从 `/` 到 `/about` 再返回，每次导航都追加一组三条记录。

## 理解题

做完后用文字回答下面的问题，不需要写进代码；验收时会检查你的回答。

- [U1] 为什么日志顺序固定是 beforeEach → beforeResolve → afterEach？
- [U2] 为什么不能在 `afterEach` 里通过 `return false` 取消这次导航？
