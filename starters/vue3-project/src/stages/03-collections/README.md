# 阶段 03-collections · 集合与请求列表

> 参考版：用 Pinia 管理集合，完成列表、搜索、创建、删除与集合详情。

## 先读

- `collections.js`
- `CollectionsView.vue`
- `CollectionDetailView.vue`
- `RequestList.vue`

## 关键知识点

- Setup Store
- getters
- actions
- storeToRefs
- 路由参数
- 作用域插槽

## 对应 zx 笔记

- [Vue 3 的 reactive 是什么](https://cordis.234.wiki/notes/cb772820-6e13-45c1-8717-e16ee464194c)
- [Vue 3 的 toRef 与 toRefs 是什么](https://cordis.234.wiki/notes/a94b9655-fe7d-4737-be14-504a49bb70ef)
- [Vue 3 组件通信：props 与自定义事件](https://cordis.234.wiki/notes/c38a3444-1abd-46bb-87ec-62d874d605ef)
- [Pinia 官方文档：Defining a Store](https://pinia.vuejs.org/core-concepts/)

## 本阶段必须完成

- [ ] 补完集合同步与增删
- [ ] 补 query 搜索
- [ ] 补集合详情与请求列表

## 验收

按上面的任务逐项运行，确认页面可操作、控制台无报错，再进入下一阶段。

本阶段代码都在本目录；入口文件 `src/main.js` 和样式 `src/styles.css` 保持根目录。

## 知识卡片（会在后续文件重复出现）

> 重复不是复制粘贴错误，是复习。第一次没记住，就在下一个文件里再读一遍。

**Pinia Setup Store**

- Setup Store 用 `ref`、`computed`、函数来定义 state、getter、action。
- `storeToRefs` 只把 state 和 getter 转成 ref；action 仍然从 store 上取，不能解构。
- 修改 state 要在 action 里完成，页面不要直接改 store 内部数组。

**toRefs**

- 从 reactive 对象解构之前，先用 `toRefs` 把属性转成 ref；这样解构后还连着原对象。
- 模板自动解包；JavaScript 里仍然通过 `.value` 读写。

**路由参数**

- 动态路由参数从 `props` 或 `toRef(props, 'id')` 读。
- 参数变化时页面不会自动重建，需要 `watch` 重新取数据。

