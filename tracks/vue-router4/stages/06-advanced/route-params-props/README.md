# 路由传参：params、query、props

对应线上知识卡：[ROUTER4-6.1 路由传参：params、query、props](https://cordis.234.wiki/cards/44d9bbe0-1a5a-477c-b97e-cf56fbc61a9b)

## 本练习练什么

给 `/items/:id` 开启 `props: true`，并在组件 props 变化时用 `watch` 重新加载数据。

## 涉及文件

- `src/router/index.js（TODO）`
- `src/views/ItemView.vue（TODO）`
- `src/App.vue`
- `src/views/HomeView.vue`

## 怎么运行

在仓库根目录执行：

```bash
npm install --prefix tracks/vue-router4
npm run ex -- vue-router4 route-params-props
```

只想换端口时加 `--port 5174`。

## TODO 位置

- src/router/index.js：给 `/items/:id` 记录加 `props: true`。
- src/views/ItemView.vue：用 `watch(() => props.id, ...)` 监听 props 变化，把新 id 追加到 `loadLog`，并更新 `loadedId`。

## 完成标准（可观察结果）

- 访问 `/items/1` 时页面显示 `props.id: 1`，加载日志有一条 `加载 1`。
- 从 `/items/1` 切到 `/items/2`（同一条路由记录）时组件复用、不会重新创建，但加载日志追加 `加载 2`，`loadedId` 变为 2。
- 在 URL 的 query 加上 `?tab=detail`，页面仍显示 `route.query.tab` 为 detail。

## 理解题

做完后用文字回答下面的问题，不需要写进代码；验收时会检查你的回答。

- [U1] 从 `/items/1` 切到 `/items/2` 时组件没有重新创建，为什么仍要在 `watch(() => props.id, ...)` 里重新加载数据？
- [U2] `props: true` 是如何把路径中的 id 交给 ItemView 的？query 参数 `tab` 会不会也自动变成 props？
