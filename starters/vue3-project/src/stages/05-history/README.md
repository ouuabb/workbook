# 阶段 05-history · 请求历史

> 参考版：记录最近请求，支持按方法筛选、重放和清空。

## 逐文件导读

| 文件 | 对应知识点 | 先读什么 | 验收什么 |
| --- | --- | --- | --- |
| `history.js` | Setup Store、数组上限、跨 store 清理 | `record()` 里 `unshift` → `slice(0, 50)` 的顺序 | 连发 60 次后只剩 50 条；删集合后它的历史记录一起消失 |
| `HistoryView.vue` | `computed` 过滤、query 同步、编程式导航（重放） | 两个 `watch` 的方向，和 `replay()` 只传 id 的设计 | 地址出现 `?method=GET` 且刷新后仍生效；重放能回填工作台 |

## 本阶段读法

1. 先读 `history.js`：历史是“只追加 + 截断”的日志，没有编辑功能。
2. 再读 `HistoryView.vue` 的 `filtered` 和两个 `watch`：与 03 的搜索是同一套模式。
3. 最后读 `replay()`：只把 id 交给工作台，接收端在 `02-workbench/HomeView.vue` 的 `watch(route.query.replay)`。
4. 对照思考：为什么历史记录里存的是带 `{{baseUrl}}` 的原始 URL，而不是解析后的地址。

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

- [ ] 补历史记录与上限
- [ ] 补 query 方法筛选
- [ ] 补重放和清空

## 验收

按上面的任务逐项运行，确认页面可操作、控制台无报错，再进入下一阶段。

本阶段代码都在本目录；入口文件 `src/main.js` 和样式 `src/styles.css` 保持根目录。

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

