# 验收单：router3-programmatic-named-nav

- 练习：`vue-router3/stages/03-navigation/05-router3-programmatic-named-nav`
- 知识卡：ROUTER3-3.1 编程式导航与命名路由
- 验收版本：1

## 必过项

- [B1] 在首页点击“用 push 打开 c1”后地址变为 `/collections/c1?tab=info`，页面显示“集合详情 c1”且 `query.tab` 为 `info`；使用浏览器后退可回到 `/`。
- [B2] 点击“用 replace 打开 c2”后地址变为 `/collections/c2`，页面显示“集合详情 c2”且不显示 c1 的 `tab=info`。
- [B3] 在已经位于详情页时使用 replace 打开另一详情，浏览器后退不会回到被替换掉的上一个详情地址。
- [C1] 只在 `src/App.vue` 的 `openDetail` 和 `replaceDetail` 中完成：用 `this.$router.push` 跳转命名路由 `collection-detail`（`params.collectionId = 'c1'`、`query.tab = 'info'`），用 `this.$router.replace` 跳转同一命名路由（`params.collectionId = 'c2'`）；不改路由表、视图或其他方法。

## 理解题

- [U1] 为什么这里用 `name: 'collection-detail'` 加 `params`，而不是直接拼 `/collections/c1` 字符串？
  - 关键点：命名路由根据路由表中的 `name` 生成地址，路径结构集中维护；`params` 会填入动态段 `:collectionId`；直接写死路径在路由结构变化时容易失效。
- [U2] `push` 和 `replace` 都跳到详情页，它们对浏览器历史记录的影响有什么不同？
  - 关键点：`push` 新增一条历史记录，后退会回到前一个地址；`replace` 替换当前历史记录而不新增，后退会跳过被替换的详情地址。

## 不检查

- 页面布局、按钮样式、配色与额外装饰。
- 本练习没有要求的对象式路由、历史记录条数展示或其他详情字段。
