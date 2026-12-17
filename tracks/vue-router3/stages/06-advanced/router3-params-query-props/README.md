# 传参 params、query 与 props

对应线上知识卡：[ROUTER3-6.1 传参 params、query 与 props](https://cordis.234.wiki/cards/502f15fe-9a35-4651-a02d-6af2b8e8ef9b)

## 本练习练什么

用函数形式的 `props` 把路径 `params` 和 `query` 一起解耦成组件 props，并确认参数值都是字符串。

## 涉及文件

- `src/router/index.js（TODO）`
- `src/App.vue`
- `src/views/HomeView.vue`
- `src/views/RequestDetailView.vue`

## 怎么运行

在仓库根目录执行：

```bash
npm install --prefix tracks/vue-router3
npm run ex -- vue-router3 router3-params-query-props
```

## TODO 位置

- `src/router/index.js`：把 `request-detail` 路由的 `props` 从空对象函数改为函数形式，返回 `{ collectionId: route.params.collectionId, requestId: route.params.requestId, from: route.query.from }`。

## 完成标准（可观察结果）

- 访问 `/collections/c1/requests/r2?from=list` 时组件通过三个 props 收到 `c1`、`r2`、`list`。
- 页面显示这些值的 `typeof` 都是 `string`。

## 理解题

做完后用文字回答下面的问题，不需要写进代码；验收时会检查你的回答。

- [U1] 为什么这里用函数形式的 `props`，而不是简单的 `props: true`？
- [U2] 为什么从地址中取出的 `collectionId`、`requestId` 和 `from` 都是字符串？
