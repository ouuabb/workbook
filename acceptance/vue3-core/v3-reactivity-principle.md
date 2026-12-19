# 验收单：v3-reactivity-principle

- 练习：`vue3-core/stages/12-reactivity-internals/84-v3-reactivity-principle`
- 知识卡：VUE3-12.1.1 Vue 3 响应式原理是什么
- 验收版本：1

## 必过项

- [B1] 页面初始的计数日志为 `count = 0`，分支日志为 `分支 = A`。
- [B2] 点击一次“count + 1”后新增一条 `count = 1` 的计数日志；随后点击“改 name”，计数日志不新增。
- [B3] 点击“切换分支”后分支日志新增 `分支 = B`；再点击“改 b”新增 `分支 = Bb`；再点击“改 a”不新增分支日志。
- [C1] `src/miniReactivity.js` 的 `reactive` 用 Proxy 拦截 get/set，get 中调用 `track`、set 中值变化后调用 `trigger`，嵌套对象返回缓存后的 reactive Proxy。
- [C2] `src/miniReactivity.js` 的 `track` 从 `targetMap` 找到 target/key 对应的依赖集合并登记当前 `activeEffect`；`trigger` 遍历集合逐个执行 effect 的 `run()`；`ReactiveEffect.run()` 在重跑前调用 `cleanupEffect`，并用 `effectStack` 维护嵌套的 `activeEffect`。

## 理解题

- [U1] `targetMap` 的两层分别以什么为 key、以什么为值？`activeEffect` 在 `track` 和 `trigger` 之间起什么作用？
  - 关键点：第一层是 `WeakMap`，key 为原始对象、值为该对象的 `Map`；第二层 `Map` 的 key 为属性名、值为依赖集合。`activeEffect` 在 track 时标识要登记进集合的 effect，trigger 时重跑这些 effect，让它们继续收集新一轮依赖。
- [U2] `effect.run()` 每次重跑前为什么要调用 `cleanupEffect`？条件分支切换时它如何影响旧 key 的触发？
  - 关键点：清理保证 effect 只保留这一轮真正读取的 key；分支从 A 切到 B 时，A 的旧依赖从 effect 的 deps 中删除，旧 key 的依赖集合不再包含该 effect，之后改 A 不会触发它。
- [U3] 如果内层 effect 执行结束后把 `activeEffect` 直接设为 `null`，外层 effect 后续读取的属性会出现什么问题？`effectStack` 如何避免？
  - 关键点：外层 effect 后续读取的属性无法登记到外层依赖集合，外层会被漏收集，修改这些属性时外层不会重跑；effectStack 在进入时压栈、结束时出栈，把 activeEffect 恢复为外层 effect。

## 不检查

- 页面布局、配色、字体和按钮样式。
- 没有要求的 `scheduler`、`stop`、`onCleanup`、数组、Map/Set 迭代键、只读、浅层或错误处理。
- 日志超过 8 条后的截断策略。
