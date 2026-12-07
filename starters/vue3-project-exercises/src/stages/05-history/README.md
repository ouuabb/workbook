# 阶段 05-history · 请求历史

> 练习版：记录最近请求，支持按方法筛选、重放和清空。

## 先读

- `src/stages/05-history/history.js`
- `src/stages/05-history/HistoryView.vue`
- `src/stages/02-workbench/format.js`（`formatTime` / `statusClass`）

## 本阶段文件导览

| 文件 | 角色 | 本阶段要做什么 |
| --- | --- | --- |
| `history.js` | Setup Store：`record`、`removeForCollection`、`clear`，最多 50 条 | **改 3 个 action TODO** |
| `HistoryView.vue` | 列表、方法筛选、重放、清空 | **改 5 处 TODO** |
| `../02-workbench/format.js` | 时间与状态码样式 | 直接调用 |

## 关键知识点

- Setup Store
- 数组上限
- query 同步
- 编程式导航

## 对应 zx 笔记

- [Vue 3 的 watch 是什么](https://cordis.234.wiki/notes/332e6f29-a0d9-4ec8-95c2-9da024c088a6)
- [Vue 3 的 computed 是什么](https://cordis.234.wiki/notes/f8789082-9c03-4e60-a5cc-1e33f30816d1)
- [Pinia 官方文档：State / Getters / Actions](https://pinia.vuejs.org/core-concepts/)

## 本阶段必须完成

- [ ] `record`：默认 `id`/`at`/`status=0`/`elapsed=0` 在前，再用 `...entry` 覆盖
- [ ] `record`：`unshift` 到最前，并 `slice(0, 50)` 截断
- [ ] `removeForCollection`：`filter` 掉指定 `collectionId`，无命中时静默通过
- [ ] `clear`：把 `entries` 重新赋值为空数组
- [ ] `filtered`：`'all'` 返回全部，否则按 `entry.method` 过滤
- [ ] `watch(() => route.query.method)`：地址栏 → `method`，空则 `'all'`
- [ ] `watch(method)`：`method` → 地址栏，`'all'` 写成 `undefined`
- [ ] `replay(entry)`：跳到 `home` 并带 `query.replay`
- [ ] `clear()`：空列表直接返回；否则确认 → `clear()` → 提示

## 完成标准

- [ ] 切方法后列表变少，地址栏出现 `?method=GET`。
- [ ] 刷新后筛选保持；前进/后退跟着 query 变。
- [ ] 重放回到工作台，草稿被填回（依赖阶段 02 的 `loadReplay`）。
- [ ] 清空后显示空状态，刷新也不会复活。
- [ ] 历史最多 50 条；删除集合后相关历史被一起清掉。
- [ ] 调用方传 `status: 404` 时记录为 404，而不是默认 0；最新一条在数组最前。

## 如何自测

1. 发 3 个不同方法的请求。
2. 在历史页切方法、刷新、后退。
3. 重放一条，确认方法/URL/参数/请求头都被带回。
4. 清空历史，刷新确认仍为空。

完整任务边界见 `docs/stages.md`；不要把参考版直接复制进本项目。

## 知识卡片（会在后续文件重复出现）

> 重复不是复制粘贴错误，是复习。第一次没记住，就在下一个文件里再读一遍。

**computed**

- 用 computed 派生“过滤后的历史”，不要在模板里写复杂过滤。
- 依赖的 entries 或 method 变了，computed 才重新计算。

**watch 与数组**

- 监听数组时，直接改数组元素可能不会按预期触发；需要整体替换，或监听具体字段。
- 历史筛选可以直接用 computed；只有需要副作用时才用 watch。

**Pinia**

- 历史记录是 Setup Store，最多保留最近 50 条。
- 删除集合时，跨 store 清理历史；store 之间可以互相调用 action。

