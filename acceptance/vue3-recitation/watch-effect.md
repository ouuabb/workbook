# 验收单：watch-effect

- 练习：`vue3-recitation/stages/04-watch/09-watch-effect`
- 知识卡：VUE3R-4.2 watchEffect
- 验收版本：1

## 必过项

- [B1] 页面加载后 `autoLog` 有一条 `0 / hi`；修改 count 或 message 后自动追加一条新记录。
- [B2] 页面加载后 `asyncLog` 初始没有“清理：”记录，约 300ms 后出现“结果：”；输入搜索词后先出现“清理：旧查询”（第一次旧查询为空串），300ms 后出现“结果：新词”；快速连续输入时旧结果不出现。
- [B3] 开关关闭后修改 count，`filteredLog` 不增加；重新开启后追加“查询 count=当前值”，再修改 count 又会追加。
- [B4] 只修改 `late` 时 `awaitLog` 不增加；修改 `base` 后 `awaitLog` 追加一条，并带上当前 `late` 值。
- [B5] 点击“停止自动监听”后状态显示已停止；继续修改 count、message、enabled、base 或 late，`autoLog`、`filteredLog`、`awaitLog` 都不再追加对应记录；若停止时有未返回的搜索，`asyncLog` 出现“清理：当前搜索词”且之后不再出现新结果；代码用 `watchEffect` 自动收集依赖、用 `onCleanup` 清理定时器，并保存 `stopAuto`、`stopSearch`、`stopFiltered`、`stopAwait` 四个停止句柄，`stopAutoEffect` 一并停止这四个 watcher。
- [B6] 点击“暂停自动监听”后修改 count 或 message，`autoLog` 不增加且状态显示已暂停；点击“恢复自动监听”后补跑一条当前值；之后再修改 count 或 message 继续追加。
- [C1] 只修改 `src/App.vue` 中 `TODO` 标记的代码范围，保留模板、入口和样式，不引入额外依赖。

## 理解题

- [U1] watchEffect 和 watch 在依赖收集上有什么不同？
  - 关键点：watchEffect 立即执行并自动收集同步执行阶段读取的响应式依赖；watch 显式指定源，只在源变化时执行。
- [U2] 为什么 await 之后读取的响应式数据没有触发 watchEffect 重新执行？
  - 关键点：watchEffect 在同步阶段收集依赖，await 之后的读取发生在依赖收集结束之后，依赖收集停在同步阶段。
- [U3] watchEffect 里 onCleanup 应该在哪里注册？注册的清理函数在哪些时机执行？
  - 关键点：注册要放在回调的同步执行段；清理函数在下一次重跑前和 watcher 停止时执行，用来取消定时器、请求和事件监听。
- [U4] watchEffect 和 computed 分别负责什么？watchEffect 会返回计算结果或缓存吗？
  - 关键点：computed 负责返回值和缓存；watchEffect 不返回值、不缓存结果，只执行副作用。
- [U5] watchEffect 注册时立即执行发生在什么阶段？如果要读取 DOM 应该怎么做？
  - 关键点：注册即执行发生在 setup 阶段，此时模板还没挂载；读取 DOM 的副作用放到 onMounted。
- [U6] watchEffect 返回的 WatchHandle 有哪些控制方法？pause 和 stop 有什么不同？
  - 关键点：可直接调用或 .stop()，Vue 3.5 起支持 .pause() 和 .resume()；pause 只暂停触发，resume 时暂停期间有变化会补跑一次，stop 不可逆。
- [U7] 需要比较新旧值、精确指定监听源、做防抖或去重时，为什么用 watch 而不是 watchEffect？
  - 关键点：watch 显式指定源并能收到 newValue、oldValue，适合比较新旧值、精确指定源、防抖或去重；watchEffect 不指定源、没有新旧值，自动收集依赖，适合一组状态任意变化都同步当前结果。

## 不检查

- 页面布局、配色、字体和额外装饰。
- 本练习没有要求的其他功能、路由或依赖。
