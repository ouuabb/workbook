# computed 的依赖追踪边界

对应线上知识卡：[VUE3-3.1.5 computed 的依赖追踪边界](https://cordis.234.wiki/cards/853f26f8-2b0d-4bbc-b326-c2958824789b)

## 目标

在 `src/App.vue` 中用 `computed` 从响应式列表派生总价和摘要，观察依赖变化后派生值自动更新。

## 运行

在仓库根目录执行：

```bash
npm install --prefix tracks/vue3-core
npm run ex -- vue3-core v3-computed-deps
```

只想换端口时加 `--port 5174`。

## 任务

1. 实现 `total`：用 `computed` 对 `items` 调用 `reduce`，累加 `price * qty`，初值写 `0`。
2. 实现 `summary`：用 `computed` 返回 `${items.length} 种，共 ${total.value} 元`。
3. 返回 `items`、`total`、`summary`，保留已有的输入框和“加一项”按钮。
4. 修改数量或新增条目，观察总价和摘要是否自动更新。

## 自检

- 初始页面显示“2 种，共 35 元”。
- 把第一项数量改成 4，摘要变为“2 种，共 55 元”。
- 点击“加一项”后变为“3 种，共 43 元”。
- 全程没有手工给 `total` 或 `summary` 赋值。

## 理解题

做完后用文字回答下面的问题，不需要写进代码；验收时会检查你的回答。

- [U1] `total` 和 `summary` 的依赖是如何被收集的？
- [U2] 为什么修改数量或新增条目后总价和摘要会自动更新？

## 你可以先看

- `src/App.vue` 的 `TODO` 注释。
- 对应知识卡的“最小示例”和“边界与常见错误”部分。
