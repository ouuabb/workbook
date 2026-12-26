# 验收单：reactivity-internals

- 练习：`vue3-recitation/stages/12-reactivity-internals/23-reactivity-internals`
- 知识卡：VUE3R-12.1 Vue 3 响应式原理
- 验收版本：1

## 必过项

- [B1] `mini-reactivity.js` 维护 `activeEffect`、`effectStack`、`targetMap`，以 `target → key → effect 集合` 组织依赖（WeakMap 或 Map 均可）；`track` 只在 `activeEffect` 存在时登记，`trigger` 只重跑订阅了该 key 的 effect；数组、Map/Set 的迭代键也会被追踪。页面初始迭代键日志为 `array: 1`、`map: a=1`、`set: x`；点击“数组 push”新增 `array: 1,2`、再点新增 `array: 1,2,3`，点击“Map set”新增 `map: a=1, b=2`、再点新增 `map: a=1, b=2, c=3`，点击“Set add”新增 `set: x, y`、再点新增 `set: x, y, z`，三者不互相触发。
- [B2] `effect` 创建后立即执行一次；每次重跑前清理上一轮依赖，再收集本轮读取；用 `effectStack` 保存和恢复外层 `activeEffect`，嵌套 effect 结束后外层继续生效；返回可重复调用的 runner。页面嵌套日志初始先 `inner: 0` 再 `outer: 0`；点击“内层 inner +1”只新增 `inner: 1`，不新增外层日志；点击“外层 outer +1”只新增 `outer: 1`，不新增内层日志；点击“再次调用主 effect runner”后主 effect 日志新增一行当前状态的 `show: ...` 或 `hidden`。
- [B3] `reactive` 用 Proxy 的 get 调用 `track`，set 和 delete 调用 `trigger`；深层对象读取后访问同一对象复用缓存的 Proxy。页面显示 `state.nested === state.nested` 为 true；点击“nested.value +1”后深层日志新增 `nested.value: 1` 且当前深层值变为 1。
- [B4] 主 effect 场景从初始 `count=0` 分别验证：初始日志 `show: 0`；从初始点击 `count +1` 后新增 `show: 1` 且当前状态 count 为 1；从初始点击“改 text”后不新增日志且当前状态 text 为 `hi!`；从初始点击“切换 show”隐藏后新增 `hidden`，隐藏期间 count/other 变化都不新增日志但当前状态对应数字更新；从初始隐藏且隐藏期间只点 `other +1`，再次显示后为 `show: 0`；若先执行过 `count +1`（count=1）再隐藏，隐藏期间只点 `other +1`，再次显示后为 `show: 1`；若 count=1 时隐藏并在隐藏期间点一次 `count +1`（count=2），再次显示后为 `show: 2`。
- [B5] 当前状态行、嵌套状态行和深层区块在“改 text”“隐藏期间 other +1”“嵌套/深层按钮”后都立即更新，说明独立视图刷新生效，且该刷新不改变 miniReactive 的依赖收集。
- [C1] 只修改 `src/mini-reactivity.js` 中 `TODO` 标记的代码范围；`src/App.vue` 中所有场景均为预置 starter，保留 `src/App.vue`、模板、入口和样式，不引入额外依赖。
- [C2] 页面初始可渲染且不抛错；未完成 TODO 时当前状态行显示初始值，各组 miniEffect 日志为空。

## 理解题

- [U1] 在 effect 外部读取 reactive 数据会收集依赖吗？为什么？
  - 关键点：不会收集；track 只在当前有 activeEffect 时登记依赖，在 effect 外读取建立不了订阅。
- [U2] 条件分支切换后，旧依赖为什么不会继续触发？
  - 关键点：effect 重跑前会清理上一轮依赖，再收集这一轮实际读到的 key；旧 key 对应的 effect 已被移除，所以不会再触发。
- [U3] 调度器决定什么？组件渲染、computed、watch 分别怎样调度？
  - 关键点：调度器决定 effect 何时重跑；组件渲染 effect 进入更新队列批量执行，computed 标记需要重算，watch 决定回调与清理时机。
- [U4] ref 的 `.value` 怎样完成 track/trigger？reactive 为什么需要缓存 Proxy 来支持深层读取？
  - 关键点：ref 通过 `.value` 的 getter 调用 track、setter 调用 trigger；reactive 读取深层对象时返回缓存 Proxy，使嵌套属性访问也能被追踪，并避免同一对象重复创建代理。
- [U5] 嵌套 effect 执行时，`activeEffect` 为什么要用栈保存和恢复外层 effect？effect 返回的 runner 怎样支持重复调用？
  - 关键点：内层 effect 执行时覆盖 activeEffect，结束后需要恢复外层 effect，栈结构保存嵌套层级，避免内层依赖登记到错误的外层 effect 上；effect 返回的 runner 每次调用都重新把 activeEffect 指向自身、清理旧依赖并重新收集，因此可重复执行。
- [U6] 官方 effect 还支持哪些能力（scheduler、stop、onCleanup、effectScope）？各自解决什么问题？
  - 关键点：scheduler 自定义重跑时机，stop 停止 effect，onCleanup 注册重跑前清理，effectScope 统一管理一组 effect 的生命周期。

## 不检查

- 页面布局、配色、字体和额外装饰。
- 本练习没有要求的其他功能、路由或依赖。
