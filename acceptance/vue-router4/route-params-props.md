# 验收单：route-params-props

- 练习：`vue-router4/stages/06-advanced/14-route-params-props`
- 知识卡：ROUTER4-6.1 路由传参：params、query、props
- 验收版本：1

## 必过项

- [B1] 访问 `/items/1` 时页面显示“props.id：1”，“loadedId”为 1，加载日志包含“加载 1”。
- [B2] 从 `/items/1` 切换到 `/items/2` 时组件复用，加载日志变为“加载 1 → 加载 2”，`loadedId` 变为 2。
- [B3] 访问 `/items/1?tab=detail` 时页面“route.query”显示 `{"tab":"detail"}`，路由参数 id 仍为 1。
- [C1] 只在 `src/router/index.js` 给 `/items/:id` 记录加 `props: true`，只在 `src/views/ItemView.vue` 用 `watch(() => props.id, ...)` 在 id 变化时更新 `loadedId` 并向 `loadLog` 追加 `加载 <新id>`；不改路由表其他记录、`App.vue` 和入口，不引入额外依赖。

## 理解题

- [U1] 从 `/items/1` 切到 `/items/2` 时组件没有重新创建，为什么仍要在 `watch(() => props.id, ...)` 里重新加载数据？
  - 关键点：同一条路由记录 `/items/:id` 会被复用，`setup` 只执行一次；只监听 `props.id` 才能在参数变化时响应，若只在 `onMounted` 加载，切换 id 后不会再次触发加载。
- [U2] `props: true` 是如何把路径中的 id 交给 ItemView 的？query 参数 `tab` 会不会也自动变成 props？
  - 关键点：`props: true` 把路由的 `params` 映射为组件 props；`query` 不属于这条映射，组件仍需通过 `route.query` 读取。

## 不检查

- 页面布局、配色、字体和导航样式。
- 本练习没有要求的接口请求、缓存、错误处理或额外依赖。
