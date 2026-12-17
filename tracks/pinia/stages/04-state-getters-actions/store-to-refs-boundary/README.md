# storeToRefs 与响应式边界

对应线上知识卡：[PINIA-4.3 storeToRefs 与响应式边界](https://cordis.234.wiki/cards/0d5a4e8d-f171-4f62-9700-305c36831bb9)

## 本练习练什么

区分直接解构 store 与 `storeToRefs` 的响应式差异，覆盖数组替换、嵌套对象字段和 getter。

## 涉及文件

- `src/App.vue`
- `src/stores/history.js`

## 怎么运行

在仓库根目录执行：

```bash
npm install --prefix tracks/pinia
npm run ex -- pinia store-to-refs-boundary
```

## TODO 位置

`src/App.vue`：把 `entries`、`filters`、`filtered` 改为通过 `storeToRefs(store)` 获取。

## 完成标准（可观察结果）

- 页面初始显示 2 条请求、过滤后 2 条。
- 输入过滤词后过滤列表立即更新；点击“新增请求”后总数与过滤结果同步增加。
- 点击“清空”后列表归零；点击“清空过滤词”后输入框清空且过滤结果恢复。

## 理解题

做完后用文字回答下面的问题，不需要写进代码；验收时会检查你的回答。

- [U1] 为什么直接解构 `entries`、`filtered` 后，action 整体替换数组或 getter 重新计算时页面不更新？
- [U2] `filters` 是嵌套对象，为什么经 `storeToRefs` 取出后，修改 `filters.keyword` 仍能驱动过滤结果更新？
