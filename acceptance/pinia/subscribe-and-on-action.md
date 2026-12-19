# 验收单：subscribe-and-on-action

- 练习：`pinia/stages/05-state-events/11-subscribe-and-on-action`
- 知识卡：PINIA-5.2 $subscribe 与 $onAction
- 验收版本：1

## 必过项

- [B1] 页面初始显示当前条目 0 条，订阅日志为空。
- [B2] 输入非空 URL 点击“添加”后条目列表增加一项，日志出现 state 变化记录以及 action 的 start 与 done（含返回值）记录。
- [B3] URL 留空点击“添加”后条目列表不变，日志出现 action 的 onError 失败记录，并出现页面捕获的错误信息。
- [B4] 点击“清空”后条目归零，日志再次出现一条 state 变化记录。
- [C1] 只在 `src/App.vue` 的 TODO 处注册 `$subscribe` 与 `$onAction`：回调把记录写入 logs，保存两个停止函数并在 `onUnmounted` 中调用；不修改 `src/stores/entries.js`，保留 `add()` 中的 try/catch。

## 理解题

- [U1] `$subscribe` 和 `$onAction` 分别监听什么？为什么本练习两个都要注册？
  - 关键点：`$subscribe` 监听 state 变更（mutation），适合记录数据变化；`$onAction` 监听 action 调用，提供 name、after、onError 等钩子；本练习既要记录条目数量的变化，也要记录 action 的调用结果与异常。
- [U2] action 抛错时，页面的 `try/catch` 会不会影响 `$onAction` 的 `onError` 记录？为什么？
  - 关键点：Pinia 包装 action 调用，在 action 抛出时先触发 `onError` 回调再把错误继续抛给调用方；`add()` 的 try/catch 只是接住抛出的错误避免未捕获异常，不会阻止 `onError` 执行。

## 不检查

- 页面布局、配色、字体和日志文字格式细节。
- 本练习没有要求的异步 action、日志持久化或额外 store。
