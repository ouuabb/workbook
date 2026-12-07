# 阶段 03-collections · 集合与请求列表

> 练习版：用 Pinia 管理集合，完成列表、搜索、创建、删除与集合详情。

## 先读

- `src/stages/03-collections/collections.js`
- `src/stages/03-collections/CollectionsView.vue`
- `src/stages/03-collections/CollectionDetailView.vue`
- `src/stages/03-collections/RequestList.vue`

## 本阶段文件导览

| 文件 | 角色 | 本阶段要做什么 |
| --- | --- | --- |
| `collections.js` | Setup Store：集合与请求的增删改查、种子数据 | **改 8 个 action TODO** |
| `CollectionsView.vue` | 集合列表、query 搜索、创建、删除 | **改 5 处 TODO** |
| `CollectionDetailView.vue` | 集合详情、新建请求、删除集合 | **改 2 处 TODO** |
| `RequestList.vue` | 请求列表 + `#actions` 作用域插槽 | 读，不改 |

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

- [ ] `collections.js` 的 8 个 action：`byId`、`requestById`、`addCollection`、`addRequest`、`updateRequest`、`removeRequest`、`removeCollection`、`reset`
- [ ] `addRequest` 深复制 `params`/`headers`，集合不存在时返回 `null`
- [ ] `removeCollection` 删除集合后调用 `useHistoryStore().removeForCollection(id)`
- [ ] `filtered`：按 `q` 过滤名称/说明，空关键字返回全部
- [ ] 两个 `watch`：输入框 ↔ `route.query.q` 双向同步，空值写成 `undefined`
- [ ] `createCollection()`：空名称拦截、创建、清表单、跳详情
- [ ] `removeCollection()`：确认后调用 action，提示删除成功
- [ ] 集合详情的 `addRequest()`：新建请求并跳到请求编辑页
- [ ] 集合详情的 `removeCollection()`：删除后回列表，不在已删除页面停留
- [ ] 读 `RequestList.vue`，说出 `#actions` 作用域插槽如何拿到当前请求

## 完成标准

- [ ] 搜索实时生效，地址栏出现 `?q=xxx`，刷新后筛选保持。
- [ ] 空名称被拦截；创建成功跳到 `/collections/:collectionId`。
- [ ] 删除前有确认；删除后列表与请求计数同步变化。
- [ ] 集合详情刷新仍能显示；不存在的集合显示“集合不存在。”
- [ ] 列表右侧操作来自父级插槽，不是 `RequestList` 内部写死。
- [ ] 删除集合后历史页里该集合的记录一起消失；`reset` 后恢复成种子集合。
- [ ] 新建请求后再改页面草稿的参数，store 里的请求不受影响（深复制生效）。

## 如何自测

1. 建 3 个集合，搜索其中一个的字，再清空，刷新确认 `?q=` 一致。
2. 创建集合后立刻删除，确认确认框与跳转。
3. 进集合详情新建请求，返回列表看计数。
4. 访问 `/collections/不存在的id`，阶段 09 完成后应被重定向。

完整任务边界见 `docs/stages.md`；不要把参考版直接复制进本项目。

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

