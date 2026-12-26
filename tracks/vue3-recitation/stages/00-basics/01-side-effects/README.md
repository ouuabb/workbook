# 副作用

对应线上知识卡：[VUE3R-0.1 副作用](https://cordis.234.wiki/cards/71acf750-682c-42c9-b7cb-9827fb308744)

## 目标

区分纯计算和副作用：用 computed 计算总价，用 watch 在总价变化后记录日志，再用 watchEffect 自动追踪总价并演示清理与停止。

## 运行

在仓库根目录执行：

```bash
npm install --prefix tracks/vue3-recitation
npm run ex -- vue3-recitation side-effects
```

只想换端口时加 `--port 5174`。

## 任务

1. 在 `src/App.vue` 中把占位的 `total` 改成 `computed`，根据 `price` 和 `quantity` 算出总价。
2. 用 `watch` 监听 `total`；每次总价变化时，把 `旧值 → 新值` 追加到 `logs`。
3. 在 `startEffect` 中补全 TODO 3：用 `watchEffect` 自动追踪 `total`，把当前总价追加到 `effectLogs`；用 `onCleanup` 注册清理，在重跑或停止时追加“清理上一次记录”；把停止函数保存到 `stopEffect` 并标记运行状态。停止按钮已由 `stopEffectRun` 接好。
4. 保留 `computed` 的纯计算职责，记录日志只放在 `watch` 和 `watchEffect` 回调里；不改模板、入口和样式。

## 自检

- 页面加载时总价显示 10，日志为空，watchEffect 状态为“已停止”。
- 修改价格或数量后，总价立即变化，`watch` 日志只多出一条记录。
- 总价的计算过程中没有写日志；日志来自 watch 和 watchEffect 回调。
- 点击“开启 watchEffect”后立即追加一条“当前总价”记录；之后修改价格或数量会自动追加新记录，不需要写依赖列表。
- watchEffect 重跑前出现“清理上一次记录”；点击“停止 watchEffect”后出现清理和停止记录，再修改价格或数量不再追加自动记录。

## 理解题

做完后在 [理解题.md](理解题.md) 中用文字回答下面的问题；验收时会检查你的回答。

## 你可以先看

- 题目目录里的 `知识索引.md`，先背下本节的核心结论。
- `src/` 中的 `TODO` 注释和对应知识卡的正文。
