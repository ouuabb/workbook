# watch 与 watchEffect

对应线上知识卡：[VUE3R-4.3 watch 与 watchEffect 背诵卡](https://cordis.234.wiki/cards/f2f06e29-e8f4-4b2f-a342-07492b16672e)

## 目标

对比 watch 的显式源和 watchEffect 的自动依赖，观察 onCleanup 的两次执行时机，区分 setup 中与异步创建的 watcher 的停止方式，并明确 computed 的分工。

## 运行

在仓库根目录执行：

```bash
npm install --prefix tracks/vue3-recitation
npm run ex -- vue3-recitation watch-vs-watcheffect
```

只想换端口时加 `--port 5174`。

## 任务

1. 用 `watch` 监听 `score`，把 `${oldValue} → ${newValue}` 追加到 `watchLog`，并把返回值保存到 `stopWatch`。
2. 用 `watchEffect` 自动读取 `score` 和 `bonus`，先在回调里捕获本轮总分（如 `const currentTotal = score.value + bonus.value`），把 `总分 ${currentTotal}` 追加到 `effectLog`；在回调中用 `onCleanup` 注册清理，清理时把 `清理：总分 ${currentTotal}` 追加到 `cleanupLog`，让清理日志记录的是上一轮的旧总分；把返回值保存到 `stopEffect`。
3. 用 `computed` 实现 `total`，值为 `score + bonus`。
4. 实现 `stopAll`，停止 watch 与 watchEffect 两个同步监听（调用两个停止句柄）并把 `stopped` 置为 `true`。
5. 实现 `createAsyncWatch`：用 `setTimeout` 异步创建 `watch(bonus, ...)`，变化时把 `异步 bonus → ${value}` 追加到 `asyncLog`，把返回值保存到 `stopAsync`，并把 `asyncStopped` 置为 `false`；创建前若已有 `stopAsync` 先停止旧 watcher（`if (typeof stopAsync === 'function') stopAsync()`），避免重复创建泄漏旧 watcher。
6. 实现 `stopAsyncWatch`：用 `if (typeof stopAsync === 'function') stopAsync()` 停止异步 watcher，未创建时点击不报错，并把 `asyncStopped` 置为 `true`。

## 自检

- 页面加载后 watchLog 为空，effectLog 有一条“总分 10”，total 为 10，cleanupLog 为空；异步 watcher 显示“未停止”。
- 点击“bonus +1”后 watchLog 保持原样、effectLog 增加一条、total 增加；点击“score +1”后 watchLog 和 effectLog 都增加。
- watchLog 每条包含旧值和新值，effectLog 只包含当前总分。
- 每次 score 或 bonus 变化时，cleanupLog 先增加一条旧总分的“清理：总分 N”，effectLog 再增加本轮新总分。
- 点击“停止同步监听”后，继续修改 score 或 bonus，total 继续更新，但 watchLog 和 effectLog 保持原样；cleanupLog 出现一条停止时的“清理：总分 N”（最后一轮捕获的总分），状态显示已停止。
- 未点击“创建异步 watcher”时先点击“停止异步 watcher”不报错，状态显示已停止。
- 点击“创建异步 watcher”后，点击“bonus +1”asyncLog 增加；点击“停止异步 watcher”后再点“bonus +1”，asyncLog 保持原样，状态显示已停止。
- 连续点击两次“创建异步 watcher”后点击“bonus +1”，asyncLog 只增加一条，旧 watcher 不重复写入。

## 理解题

做完后在 [理解题.md](理解题.md) 中用文字回答下面的问题；验收时会检查你的回答。

## 你可以先看

- 题目目录里的 `知识索引.md`，先背下本节的核心结论。
- `src/` 中的 `TODO` 注释和对应知识卡的正文。
