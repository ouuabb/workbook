# 验收单：router3-params-query-props

- 练习：`vue-router3/stages/06-advanced/11-router3-params-query-props`
- 知识卡：ROUTER3-6.1 传参 params、query 与 props
- 验收版本：1

## 必过项

- [B1] 访问 `/collections/c1/requests/r2?from=list` 时页面显示 `collectionId：c1`、`requestId：r2`、`from：list`，表示组件通过 props 收到三个值。
- [B2] 页面显示三个值的 `typeof` 都是 `string`（例如显示 `c1（string）`、`r2（string）`、`list（string）`）。
- [C1] 只修改 `src/router/index.js` 中 `request-detail` 路由的 `props`，把它改成函数形式 `(route) => ({ collectionId: route.params.collectionId, requestId: route.params.requestId, from: route.query.from })`；保留路径、name 和组件，不改 `RequestDetailView.vue`、`App.vue` 或其他路由。

## 理解题

- [U1] 为什么这里用函数形式的 `props`，而不是简单的 `props: true`？
  - 关键点：`props: true` 只会把路由动态段 params 映射为 props，拿不到 query；本题还要把 `from` 从 query 传给组件；函数形式拿到完整 route 对象，可同时返回 params 和 query 字段。
- [U2] 为什么从地址中取出的 `collectionId`、`requestId` 和 `from` 都是字符串？
  - 关键点：路径参数和 query 值都是从 URL 中解析出的文本；Vue Router 不会自动把数字或布尔字面量转换类型；函数 props 原样返回这些值，所以组件收到的 `typeof` 都是 `string`。

## 不检查

- 页面布局、配色、字体、链接样式和装饰。
- 本练习没有要求的数据请求、参数校验、类型转换或 props 校验规则。
