# 验收单：watch-vs-watcheffect

- 练习：`vue3-recitation/stages/04-watch/10-watch-vs-watcheffect`
- 知识卡：VUE3R-4.3 watch 与 watchEffect 背诵卡
- 验收版本：1

## 必过项

- [B1] 页面加载后 `watchLog` 为空，`effectLog` 有一条“总分 10”，`cleanupLog` 为空，页面显示 computed total 为 10；`asyncLog` 为空且异步 watcher 显示“未停止”。
- [B2] 点击“bonus +1”后 `watchLog` 保持不变、`effectLog` 增加一条、total 增加；点击“score +1”后 `watchLog` 和 `effectLog` 都增加。
- [B3] `watchLog` 每条包含旧值和新值，`effectLog` 只显示当前总分。
- [B4] 点击“停止同步监听”后继续修改 score 或 bonus，`watchLog` 和 `effectLog` 保持原样；状态显示已停止。
- [B5] 代码检查：`stopWatch` 来自 `watch(...)` 的返回值，`stopEffect` 来自 `watchEffect(...)` 的返回值，`stopAll` 实际调用这两个句柄；只保留预置的 `let ... = null` 不算完成。
- [B6] `total` 通过 `computed` 实现，随 `score`、`bonus` 变化并立即更新。
- [B7] 回调里先捕获本轮总分；每次 score 或 bonus 变化时，`cleanupLog` 先增加一条上一轮捕获的“清理：总分 旧值”，`effectLog` 再增加本轮新总分；点击“停止同步监听”时 `cleanupLog` 出现一条停止时的“清理：总分 最后一轮捕获的总分”。
- [B8] 未创建异步 watcher 时先点击“停止异步 watcher”不报错且状态显示已停止；点击“创建异步 watcher”后点击“bonus +1”，`asyncLog` 增加一条；点击“停止异步 watcher”后再点“bonus +1”，`asyncLog` 保持原样且状态显示已停止；连续点击两次“创建异步 watcher”后点击“bonus +1”，`asyncLog` 只增加一条，旧 watcher 不泄漏重复写入。
- [C1] 只修改 `src/App.vue` 的 `TODO` 范围；保留模板、入口和样式，不引入额外依赖。

## 理解题

- [U1] watch 和 watchEffect 的触发时机有什么差异？
  - 关键点：watch 惰性执行，源变化才触发，需要 immediate 才首次执行；watchEffect 立即执行并自动追踪依赖，依赖变化后重新执行。
- [U2] watch 的回调能拿到什么，而 watchEffect 没有的是哪一项？
  - 关键点：watch 回调能拿到 newValue、oldValue 和 onCleanup；watchEffect 回调没有新旧值，只按需拿到 onCleanup。
- [U3] watch 和 watchEffect 返回的 WatchHandle 有哪些控制方法？停止后还能恢复吗？
  - 关键点：可直接调用或 .stop() 停止；Vue 3.5 起有 .pause() 和 .resume()，pause 暂停触发，resume 时暂停期间有变化补跑一次；stop 不可逆。
- [U4] 需要根据数据算出一个值给模板读时，computed、watch、watchEffect 分别负责什么？
  - 关键点：computed 负责纯计算和缓存，返回一个值给模板读；watch 和 watchEffect 负责在响应式数据变化后执行副作用。
- [U5] onCleanup 注册的清理函数在哪些时机执行？在 watchEffect 和 watch 回调里如何注册？为什么清理日志记录的是上一轮的旧总分？
  - 关键点：在下一次副作用重跑前和 watcher 停止时执行；watchEffect 回调参数直接接收 onCleanup，watch 回调的第三个参数是 onCleanup；注册要放在回调的同步执行段；本轮总分在回调里先保存为局部变量，onCleanup 闭包引用的是注册那一轮捕获的值，所以清理日志记录的是旧值，重新读取当前值得到的是新一轮的新值。
- [U6] 在 setup 顶层创建的 watcher 与在异步回调里创建的 watcher，停止方式有什么不同？
  - 关键点：setup 顶层创建的 watcher 随组件卸载自动停止；异步回调里创建的 watcher 要自己保存返回值，在 onUnmounted 里停止。
- [U7] watch 的监听源可以写成哪些形式？getter 源和数组源分别怎么写、收到什么值？
  - 关键点：源可以是 ref、getter 函数、reactive 对象或它们的数组；getter 写成返回要监听值的函数，返回值变化才触发；数组源任意一项变化触发，回调收到的新值和旧值都是按源顺序排列的数组。
- [U8] watchEffect 条件分支里没有走到的字段算依赖吗？为什么？
  - 关键点：不算依赖；watchEffect 只收集本轮同步执行段里实际读到的响应式数据，条件分支没走到的字段没有被读取，不会进入本轮依赖，修改它不会触发重跑；条件变化后下一轮走到该分支并读取时才会成为依赖。

## 不检查

- 页面布局、配色、字体和额外装饰。
- 本练习没有要求的其他功能、路由或依赖。
