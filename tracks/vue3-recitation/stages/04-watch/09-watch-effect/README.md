# watchEffect

对应线上知识卡：[VUE3R-4.2 watchEffect](https://cordis.234.wiki/cards/fca77fd3-4f3a-4e0a-87b1-fa44ddd70b8a)

## 目标

用 watchEffect 自动追踪同步依赖，处理异步清理，观察条件分支与 await 之后的依赖边界，并保存停止句柄、使用暂停和恢复。

## 运行

在仓库根目录执行：

```bash
npm install --prefix tracks/vue3-recitation
npm run ex -- vue3-recitation watch-effect
```

只想换端口时加 `--port 5174`。

## 任务

1. 用 `watchEffect` 自动读取 `count` 和 `message`，把 `${count.value} / ${message.value}` 追加到 `autoLog`，并把返回值保存到 `stopAuto`。
2. 用 `watchEffect((onCleanup) => { ... })` 自动追踪 `search`，模拟会被后续输入淘汰的异步请求：先保存当前搜索词 `query`，300ms 后写“结果：query”；用 `onCleanup` 取消定时器并写“清理：query”；把返回值保存到 `stopSearch`。这里演示的是自动追踪和过期异步结果清理，防抖和去重按知识卡用 `watch`。
3. 用 `watchEffect` 读取 `enabled`：开启时读取 `count` 并追加 `查询 count=${count.value}`，关闭时只追加“已关闭，跳过查询”；把返回值保存到 `stopFiltered`。
4. 用 `watchEffect` 读取 `base`，`await Promise.resolve()` 之后再读取 `late`，把 `base / late` 追加到 `awaitLog`；把返回值保存到 `stopAwait`。
5. 实现 `stopAutoEffect`，调用 `stopAuto`、`stopSearch`、`stopFiltered`、`stopAwait` 四个停止句柄，并把 `stopped` 置为 `true`。
6. 实现 `pauseAutoEffect` 和 `resumeAutoEffect`，分别对 `stopAuto` 调用 `pause()` 和 `resume()`，并维护 `paused` 状态。

## 自检

- 页面加载后 autoLog 有一条 `0 / hi`；asyncLog 初始没有清理记录，约 300ms 后有一条“结果：”；filteredLog 有一条“查询 count=0”；awaitLog 有一条 `1 / 10`。
- 修改 count 或 message 后 autoLog 自动多一条。
- 输入搜索词时 asyncLog 先出现“清理：旧查询”（第一次的旧查询为空串），300ms 后出现“结果：新词”；快速连续输入时旧结果不出现。
- 关闭开关后修改 count，filteredLog 不增加；重新开启后出现“查询 count=当前值”，再修改 count 又会追加。
- 只修改 late 时 awaitLog 不增加；修改 base 后 awaitLog 追加一条，并带上当前 late 值。
- 点击“停止自动监听”后状态显示已停止；继续修改 count 或 message，autoLog 保持原样；若停止时还有未返回的搜索，asyncLog 出现“清理：当前搜索词”，之后不再出现新结果。
- 停止后继续修改 enabled、base 或 late，filteredLog 和 awaitLog 都不再追加；暂停和恢复只作用于 `stopAuto`。
- 点击“暂停自动监听”后修改 count 或 message，autoLog 不增加，状态显示已暂停；点击“恢复自动监听”后补跑一次当前值，再修改 count 或 message 又会追加。

## 理解题

做完后在 [理解题.md](理解题.md) 中用文字回答下面的问题；验收时会检查你的回答。

## 你可以先看

- 题目目录里的 `知识索引.md`，先背下本节的核心结论。
- `src/` 中的 `TODO` 注释和对应知识卡的正文。
