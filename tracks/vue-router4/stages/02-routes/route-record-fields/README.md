# 路由记录字段全解

对应线上知识卡：[ROUTER4-2.2 路由记录字段全解](https://cordis.234.wiki/cards/efc0fd33-ced9-4228-953f-171a0c6c63ed)

## 本练习练什么

补齐路由记录的 `alias`、`redirect`、`props` 字段，并观察各自的地址栏与组件行为。

## 涉及文件

- `src/router/index.js（TODO）`
- `src/App.vue`
- `src/views/HomeView.vue`
- `src/views/NewView.vue`
- `src/views/UserView.vue`

## 怎么运行

在仓库根目录执行：

```bash
npm install --prefix tracks/vue-router4
npm run ex -- vue-router4 route-record-fields
```

只想换端口时加 `--port 5174`。

## TODO 位置

- src/router/index.js：给 `/new` 记录加 `alias: '/old'`。
- src/router/index.js：把 `/go` 记录改成 `redirect: '/new'`（并移除 component）。
- src/router/index.js：给 `/user/:id` 记录加 `props: true`。

## 完成标准（可观察结果）

- 访问 `/old` 仍显示 NewView，地址栏保持 `/old`，`route.name` 为 `new`。
- 访问 `/go` 后地址栏跳到 `/new`。
- 访问 `/user/7` 时 UserView 通过 props 收到 id `7`。

## 理解题

做完后用文字回答下面的问题，不需要写进代码；验收时会检查你的回答。

- [U1] `/old` 使用 alias、`/go` 使用 redirect，为什么前者地址栏保留 `/old`，后者变成 `/new`？
- [U2] 给 `/user/:id` 加上 `props: true` 后，UserView 为什么既能用 `defineProps` 接收 id，又仍能通过 `route.params.id` 读取？
