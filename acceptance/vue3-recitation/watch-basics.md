# 验收单：watch-basics

- 练习：`vue3-recitation/stages/04-watch/08-watch-basics`
- 知识卡：VUE3R-4.1 watch
- 验收版本：2

## 必过项

- [B1] 页面加载后 `keywordLog` 有一条立即执行的记录（`undefined → `）；输入关键词后每条记录带旧值和新值。
- [B2] 点击“改名字”后只有 `deepLog` 增加，连续点击两次仍每次增加；点击“换 profile”后 `profileLog` 和 `deepLog` 都增加。
- [B3] 点击“tick +1”时 `tickLog` 每次追加一条包含新 tick 值的记录；点击“停止监听 tick”后再点 tick，`tickLog` 保持不变。`watch(tick, ...)` 的返回值保存到 `stopTick`，`stopWatchingTick` 会调用它。
- [B4] 连续快速点击两次“运行任务”后，`asyncLog` 依次出现 `开始 1`、`清理 1`、`开始 2`、`完成 2`，没有“完成 1”。
- [B5] 代码使用 `watch` 的 `immediate`、getter 源、reactive 源、停止句柄以及 `onCleanup`；reactive 源直接监听即可生效（默认深层监听），允许额外写 `deep: true`。
- [B6] 点击“换姓”或“换名”后 `arrayLog` 增加一条，记录中的新旧值按 `[firstName, lastName]` 的源顺序排列。
- [B7] 点击“运行任务”后在未满 600ms 时点击“停止任务监听”，`asyncLog` 出现“清理 N”且之后没有“完成 N”，状态显示已停止；`deepLog` 中每条记录显示 old 与 new 同引用为 true。
- [C1] 只修改 `src/App.vue` 中 `TODO` 标记对应的代码（包括 `TODO 4` 的 `stopTick` 与 `watch(tick, ...)` 行）；保留模板、入口和样式，不引入额外依赖。

## 理解题

- [U1] watch 的 immediate 和 deep 选项分别解决什么问题？
  - 关键点：immediate 让回调在监听开始时立即执行一次；deep 让嵌套对象属性变化也触发回调，直接监听 reactive 源默认深层监听，监听 ref 里包着的对象时内部字段变化要写 deep: true。
- [U2] watch 支持哪些形式的数据源？
  - 关键点：ref、reactive 对象、getter 函数，或多个源组成的数组。
- [U3] 异步任务连续触发时，onCleanup 起什么作用？
  - 关键点：新任务开始前注销上次副作用，清理定时器或取消请求，防止旧结果后到覆盖新结果。
- [U4] 数组源的回调收到的新值和旧值是什么形式？getter 返回数组时默认如何比较，怎样才能在数组内容变化时触发？
  - 关键点：数组源的新值和旧值都是按源顺序排列的数组；getter 返回数组时整个数组当作一个值，默认只比较引用，数组内容变化需要 deep: true 或直接返回具体元素。
- [U5] flush 的 'pre'、'post'、'sync' 分别在什么时机执行？'pre' 和 'post' 对同一 tick 的多次变化如何处理？
  - 关键点：'pre' 默认在组件更新前执行，'post' 在 DOM 更新后执行，'sync' 每次源变化立即执行；'pre' 和 'post' 会把同一 tick 内的多次变化合并成一次回调，'sync' 不合并。
- [U6] 为什么 reactive 对象或 deep 监听时 oldValue 和 newValue 常常是同一个引用？需要比较变化前的内容时怎么办？
  - 关键点：oldValue 是上一次回调时源的值，不是变化前瞬间的快照；reactive 对象或 deep 监听时 old 与 new 是同一个引用，需要自己保存快照。
- [U7] onCleanup 注册的清理函数在哪些时机执行？停止 watcher 时如何观察到清理动作？
  - 关键点：在下一次回调前和 watcher 停止时执行；停止句柄或 stop() 停止 watcher 时会触发清理，因此能看到“清理 N”且未完成的定时器不再写“完成 N”。
- [U8] 在 setup 顶层同步创建的 watcher 和异步回调里创建的 watcher，停止方式有什么不同？effectScope 能做什么？
  - 关键点：setup 顶层同步创建的 watcher 随组件卸载自动停止；组件外或异步回调里创建的 watcher 需要自己保存返回的停止函数并在 onUnmounted 中停止；effectScope 可以把一组 watcher 放进作用域统一 stop。
- [U9] watch 返回的 WatchHandle 有哪些方法？pause、resume、stop 的行为有什么区别？
  - 关键点：WatchHandle 可以直接调用停止，也可以用 .stop()；Vue 3.5 起还有 .pause() 和 .resume()，pause 只暂停触发，resume 时如果暂停期间源有变化会补跑一次回调，stop 不可逆。
- [U10] 监听 ref 里包着的对象时，为什么内部字段变化不触发回调？怎样才能监听到？
  - 关键点：监听 ref 本身默认只观察 .value 的引用变化，内部字段变化需要 deep: true；直接监听 reactive 对象默认深层监听，getter 能精确指定字段。

## 不检查

- 页面布局、配色、字体和额外装饰。
- 本练习没有要求的其他功能、路由或依赖。
