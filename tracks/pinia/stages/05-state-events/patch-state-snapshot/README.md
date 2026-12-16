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

`src/stores/history.js`：补全 `hydrate(raw)` 的校验、归一化、就地 `splice` 恢复与返回值。

## 完成标准（可观察结果）

- 页面初始显示 2 条请求。
- 点击“添加请求”后列表增加；点击“拍快照”→再添加→点击“恢复快照”后列表恢复为快照时的内容。
- 点击“造坏快照”再点“恢复快照”，提示校验失败，当前列表不被破坏。
