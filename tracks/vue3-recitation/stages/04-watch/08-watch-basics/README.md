# watch

对应线上知识卡：[VUE3R-4.1 watch](https://cordis.234.wiki/cards/928e49ee-370a-4059-a1bc-87bdff07c6d1)

## 目标

用 watch 监听 ref、getter、reactive 对象和数组源，掌握 immediate、深层监听、停止句柄、异步清理和回调参数。

## 运行

在仓库根目录执行：

```bash
npm install --prefix tracks/vue3-recitation
npm run ex -- vue3-recitation watch-basics
```

只想换端口时加 `--port 5174`。

## 任务

1. 用 `watch` 监听 `keyword`，把 `${oldValue} → ${newValue}` 追加到 `keywordLog`，并开启 `{ immediate: true }`。
2. 用 getter 源 `() => user.profile` 监听对象引用，变化时把 `profile 换成了 ${newValue.name}` 追加到 `profileLog`。
3. 用 reactive 源直接监听 `user`（reactive 源默认深层监听），变化时把 `name 变成 ${value.profile.name}（old 与 new 同引用：${oldValue === value}）` 追加到 `deepLog`。
4. 保存 `watch(tick, ...)` 的返回值到 `stopTick`，tick 变化时把新值追加到 `tickLog`；已有的 `stopWatchingTick` 会调用它停止监听。
5. 监听 `runId`：回调开始时写“开始 N”，用 `setTimeout` 600ms 后写“完成 N”，用 `onCleanup` 清理定时器并写“清理 N”，并把返回值保存到 `stopRun`。
6. 用数组源 `[firstName, lastName]` 监听，把 `${oldValue[0]}${oldValue[1]} → ${newValue[0]}${newValue[1]}` 追加到 `arrayLog`。
7. 实现 `stopRunTask`：调用 `stopRun` 停止监听 `runId`，并把 `runStopped` 置为 `true`。

## 自检

- 页面加载后 keywordLog 有一条 `undefined → `，输入关键词后每条记录都带旧值和新值。
- 点击“改名字”后只有 deepLog 增加，再点一次仍然只有 deepLog 增加；点击“换 profile”后 profileLog 和 deepLog 都增加。
- deepLog 中每条记录都显示 `old 与 new 同引用：true`。
- 连续点击“tick +1”时 tickLog 每次追加一条包含新 tick 值的记录；点击“停止监听 tick”后继续点 tick，tickLog 保持原样。
- 连续快速点击两次“运行任务”，出现“开始 1、清理 1、开始 2、完成 2”，没有“完成 1”。
- 点击“运行任务”后在 600ms 内点击“停止任务监听”，出现“清理 N”且不再出现“完成 N”；状态显示已停止。
- 点击“换姓”或“换名”后 arrayLog 增加一条，记录包含按源顺序排列的旧值和新值。

## 理解题

做完后在 [理解题.md](理解题.md) 中用文字回答下面的问题；验收时会检查你的回答。

## 你可以先看

- 题目目录里的 `知识索引.md`，先背下本节的核心结论。
- `src/` 中的 `TODO` 注释和对应知识卡的正文。
