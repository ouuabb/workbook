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

`src/stores/history.js`：补全 `trim(limit)`，在 action 内调用 `useSettingsStore()` 读取 `historyLimit` 并裁剪条目。

## 完成标准（可观察结果）

- 页面初始上限为 3、记录 0 条。
- 连续添加 5 条记录后，列表最多保留 3 条；把上限切换到 2 后列表自动裁剪为 2 条。
- 点击“恢复默认上限”后上限回到 3；两个 store 的依赖方向始终是 history → settings。
