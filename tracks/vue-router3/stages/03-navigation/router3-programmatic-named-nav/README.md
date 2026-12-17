# 编程式导航与命名路由

对应线上知识卡：[ROUTER3-3.1 编程式导航与命名路由](https://cordis.234.wiki/cards/df5a39b5-e1eb-4449-9276-31ae8fec59b0)

## 本练习练什么

用 `this.$router.push` 配合命名路由和 `params`/`query` 跳转到详情页，并对比 `replace` 不新增历史记录的差异。

## 涉及文件

- `src/App.vue（TODO）`
- `src/router/index.js`
- `src/views/HomeView.vue`
- `src/views/CollectionDetailView.vue`

## 怎么运行

在仓库根目录执行：

```bash
npm install --prefix tracks/vue-router3
npm run ex -- vue-router3 router3-programmatic-named-nav
```

## TODO 位置

- `src/App.vue`：在 `openDetail` 中用 `this.$router.push` 跳到命名路由 `collection-detail`（params 传 `collectionId: 'c1'`，query 传 `tab: 'info'`）；在 `replaceDetail` 中改用 `this.$router.replace` 跳到同一命名路由但 `collectionId: 'c2'`。

## 完成标准（可观察结果）

- 点击“用 push 打开 c1”后地址变为 `/collections/c1?tab=info`，浏览器后退可回到首页。
- 点击“用 replace 打开 c2”后地址变为 `/collections/c2`，后退不会回到上一个详情地址。

## 理解题

做完后用文字回答下面的问题，不需要写进代码；验收时会检查你的回答。

- [U1] 为什么这里用 `name: 'collection-detail'` 加 `params`，而不是直接拼 `/collections/c1` 字符串？
- [U2] `push` 和 `replace` 都跳到详情页，它们对浏览器历史记录的影响有什么不同？
