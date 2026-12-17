# ref 与 reactive 怎么选

对应线上知识卡：[VUE3-2.3.1 ref 与 reactive 怎么选](https://cordis.234.wiki/cards/8be0fe26-9571-414b-ac85-2ab7d0fc91c1)

## 目标

按“是否整体替换”和“是否一组字段”选择 `ref` 或 `reactive`，完成一份最小状态。

## 运行

在仓库根目录执行：

```bash
npm install --prefix tracks/vue3-core
npm run ex -- vue3-core v3-ref-vs-reactive
```

只想换端口时加 `--port 5174`。

## 任务

1. 用 `ref(['A'])` 创建 `entries`。
2. 用 `reactive({ keyword: '', onlyActive: false })` 创建 `filter`。
3. 实现 `replaceEntries`：把 `entries.value` 整体替换为 `['B', 'C']`。
4. 实现 `updateKeyword`：把 `filter.keyword` 设为 `'vue'`。

## 自检

- 页面初始显示 `entries：A` 和 `keyword：（空）`。
- 点击“整体替换 entries”后显示 `entries：B,C`。
- 点击“更新 keyword”后显示 `keyword：vue`。

## 理解题

做完后用文字回答下面的问题，不需要写进代码；验收时会检查你的回答。

- [U1] 为什么 `entries` 用 `ref` 而 `filter` 用 `reactive`？
- [U2] 如果 `entries` 改用 `reactive` 数组并整体替换变量，会有什么问题？

## 你可以先看

- `src/App.vue` 的 `TODO` 注释。
- 对应知识卡的“概念”和“最小示例”部分。
