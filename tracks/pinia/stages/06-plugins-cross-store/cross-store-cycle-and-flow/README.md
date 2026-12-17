# 跨 store、循环依赖与项目状态流

对应线上知识卡：[PINIA-6.3 跨 store、循环依赖与项目状态流](https://cordis.234.wiki/cards/306fab9d-2fd6-4969-b7c0-85e70e8dfdd5)

## 本练习练什么

让 history store 在 action 内按需读取 settings store 的上限，保持 settings 不反向依赖 history，避免循环依赖。

## 涉及文件

- `src/stores/history.js`
- `src/stores/settings.js`
- `src/App.vue`

## 怎么运行

在仓库根目录执行：

```bash
npm install --prefix tracks/pinia
npm run ex -- pinia cross-store-cycle-and-flow
```

## TODO 位置

`src/stores/history.js`：补全 `trim(limit)`，在 action 内调用 `useSettingsStore()` 读取 `historyLimit` 并裁剪条目。`addEntry` 只负责追加，不自动裁剪；裁剪由 `trim(limit)` 负责，并由组件在上限变化时调用。

## 完成标准（可观察结果）

- 页面初始上限为 3、记录 0 条。
- 点击“添加记录”后列表追加一条；`addEntry` 本身不自动裁剪（例如连续添加 5 条后显示 5 条）。
- 点击“上限设为 2”后上限显示 2，组件 `watch` 调用 `history.trim(2)`，列表自动裁剪为 2 条（保留前 2 条）。
- 点击“恢复默认上限 3”后上限回到 3（列表已不超过 3，不会被补回）；两个 store 的依赖方向始终是 history → settings。允许 `history.js` 顶层 import `useSettingsStore`，但只能在 action 内调用 `useSettingsStore()`。

## 理解题

做完后用文字回答下面的问题，不需要写进代码；验收时会检查你的回答。

- [U1] 为什么 `useSettingsStore()` 要在 action 内按需调用，而不是在模块顶层或 store 创建时提前调用？
- [U2] 为什么依赖方向必须是 history → settings，而不能让 settings 也导入或调用 history？
