# 验收单：patch-state-snapshot

- 练习：`pinia/stages/05-state-events/patch-state-snapshot`
- 知识卡：PINIA-5.3 $patch 与状态快照
- 验收版本：1

## 必过项

- [B1] 页面初始显示当前条目 2 条。
- [B2] 点击“添加请求”后条目增加；点击“拍快照”后再添加，再点击“恢复快照”后列表恢复为拍快照时的内容，并提示“已恢复快照”。
- [B3] 点击“造坏快照”（entries 数组含非法项）后再点击“恢复快照”，非法项被过滤掉，页面提示“已恢复快照”，列表恢复为过滤后的空列表（当前条目 0 条），不会整份拒绝。
- [B4] 点击“造无效结构快照”（entries 不是数组）后再点击“恢复快照”，页面提示“快照校验失败，当前状态未改变”，当前列表保持不变。
- [C1] 只在 `src/stores/history.js` 的 `hydrate(raw)` 中实现：校验快照存在且 raw.entries 为数组，不满足时返回 false 且不修改 state；对 entries 逐条过滤并归一化（丢弃非对象或 url 不是字符串的项，id 缺失或非法时补递增数字，不写入未知字段）；用函数形式 `this.$patch((state) => ...)` 以 `state.entries.splice(...)` 就地替换数组并明确赋值 filters 字段；同步 nextId；entries 内非法项只过滤，过滤后照常返回 true（即使过滤为空）。不修改 `src/App.vue`。

## 理解题

- [U1] 为什么恢复数组时用函数形式 `$patch` 配合 `splice` 就地替换，而不是直接给 `store.entries` 赋一个新数组？
  - 关键点：函数形式 `$patch` 接收 state，能集中修改 entries、filters 等多处 state；`splice` 原地更新保留原数组引用，避免持有该数组引用的使用方失联；同时函数形式便于把一次恢复作为整体 patch 提交。
- [U2] 为什么要在修改 state 之前校验快照，并在恢复后同步 `nextId`？
  - 关键点：快照来自外部 JSON，内容不可信；先做结构校验可避免 entries 非数组等非法结构直接写入 state，校验失败应原样保留当前列表；数组内的非法项逐条过滤/归一化而不是整份拒绝，这是卡片 hydrate 的过滤语义；同步 nextId 防止之后新增条目与恢复出的 id 冲突。

## 不检查

- 页面布局、配色、字体和文本域样式。
- 本练习没有要求的快照历史、自动保存或持久化插件。
