# $patch 与状态快照

对应线上知识卡：[PINIA-5.3 $patch 与状态快照](https://cordis.234.wiki/cards/e258d808-f980-4b5c-ad9e-9f8db6ee4082)

## 本练习练什么

实现受控的 `hydrate(snapshot)`：校验快照、用函数形式 `$patch` 就地替换数组与字段，再恢复 state。

## 涉及文件

- `src/stores/history.js`
- `src/App.vue`

## 怎么运行

在仓库根目录执行：

```bash
npm install --prefix tracks/pinia
npm run ex -- pinia patch-state-snapshot
```

## TODO 位置

`src/stores/history.js`：补全 `hydrate(raw)` 的校验、过滤归一化、就地 `splice` 恢复与返回值。`entries` 中的非法项逐条过滤后照常恢复并返回 `true`；只有快照缺失或 `entries` 不是数组时返回 `false` 且不修改 state。

## 完成标准（可观察结果）

- 页面初始显示 2 条请求。
- 点击“添加请求”后列表增加；点击“拍快照”→再添加→点击“恢复快照”后列表恢复为快照时的内容，并提示“已恢复快照”。
- 点击“造坏快照”（`entries` 数组里含非法项）再点“恢复快照”，非法项被过滤掉，列表恢复为过滤后的空列表（0 条），提示“已恢复快照”，不会整份拒绝。
- 点击“造无效结构快照”（`entries` 不是数组）再点“恢复快照”，提示“快照校验失败，当前状态未改变”，当前列表保持不变。

## 理解题

做完后用文字回答下面的问题，不需要写进代码；验收时会检查你的回答。

- [U1] 为什么恢复数组时用函数形式 `$patch` 配合 `splice` 就地替换，而不是直接给 `store.entries` 赋一个新数组？
- [U2] 为什么要在修改 state 之前校验快照，并在恢复后同步 `nextId`？
