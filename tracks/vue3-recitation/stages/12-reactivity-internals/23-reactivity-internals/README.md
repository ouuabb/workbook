# Vue 3 响应式原理

对应线上知识卡：[VUE3R-12.1 Vue 3 响应式原理](https://cordis.234.wiki/cards/c9e5a55c-a902-4b03-9cf1-3d1e8e1b996e)

## 目标

实现最小 reactive/track/trigger/effect，观察依赖收集、触发重跑、条件分支依赖清理、数组/Map/Set 迭代键追踪、嵌套 effect 恢复和深层 Proxy 复用。

## 运行

在仓库根目录执行：

```bash
npm install --prefix tracks/vue3-recitation
npm run ex -- vue3-recitation reactivity-internals
```

只想换端口时加 `--port 5174`。

## 任务

1. 对应 TODO 1：维护 `activeEffect`、`effectStack` 和 `targetMap`，用 `target → key → effect 集合` 组织依赖；`WeakMap` 或 `Map` 均可。
2. 对应 TODO 2：实现 `cleanupEffect`、`track`、`trigger`；`track` 只在 `activeEffect` 存在时登记，`trigger` 触发该 key 对应的订阅者，并覆盖数组与 Map/Set 的迭代键（如 `for...of`、`keys`、`values`、`entries` 的遍历）；Map/Set 的 `set`/`add`/`delete` 与迭代方法在代理上要能正常调用。
3. 对应 TODO 3：实现 `effect(fn)`，创建后立即执行一次；每次重跑前清理上一轮依赖再收集本轮读取；用栈保存和恢复外层 `activeEffect`，返回可重复调用的 runner。
4. 对应 TODO 4：实现 `reactive(target)`，用 Proxy 的 get 调用 track，set 和 delete 调用 trigger；深层对象读取后复用缓存的 Proxy。

> 说明：页面上的“当前状态”和“嵌套状态”调试行由 App.vue 中独立的 `viewTick` 刷新，仅用于让 Vue 重新渲染显示，不参与 miniReactive 的依赖收集；miniReactive 是否生效只看各组 effect 日志。
>
> C1 约束：`src/App.vue` 中的所有场景都是预置 starter，不要修改 `src/App.vue`；只需完成 `src/mini-reactivity.js` 中 TODO 标记范围内的方法。

## 自检

- 完成 TODO 后页面初始日志：主 effect 日志为 `show: 0`；迭代键日志为 `array: 1`、`map: a=1`、`set: x`；嵌套 effect 日志先 `inner: 0` 再 `outer: 0`；深层日志为 `nested.value: 0`。当前状态行 count 0、text `hi`、show true、other 0，深层区块 nested.value 0、`state.nested === state.nested` 为 true。
- 点击 `count +1` 后主日志新增 `show: 1`，当前状态 count 变为 1。
- 点击“改 text”后主日志不新增，当前状态 text 变为 `hi!`。
- 点击“切换 show”隐藏后主日志新增 `hidden`，当前状态 show 为 false；隐藏期间点击 `count +1` 或 `other +1`，主日志都不新增，但当前状态行的 count 或 other 会更新。
- 若先点过一次 `count +1`（count 为 1），再点击“切换 show”隐藏，隐藏期间只点 `other +1`（没有点 `count +1`），再次点击“切换 show”显示后主日志为 `show: 1`；若从初始状态隐藏，隐藏期间只点 `other +1`，再显示后主日志为 `show: 0`；若在 count 为 1 时隐藏，隐藏期间点一次 `count +1`（count 变为 2），再显示后主日志为 `show: 2`。
- “state.count = state.count（同值）”按钮用于扩展观察；卡片正文未单列同值比较边界，不作为本练习必过项。
- 点击“再次调用主 effect runner”后主日志新增一行当前状态的 `show: ...` 或 `hidden`（例如从初始状态点击新增 `show: 0`），说明 runner 可重复调用。
- 点击“数组 push”后迭代键日志新增 `array: 1,2`，再点新增 `array: 1,2,3`；点击“Map set”后新增 `map: a=1, b=2`，再点新增 `map: a=1, b=2, c=3`；点击“Set add”后新增 `set: x, y`，再点新增 `set: x, y, z`。三者互不触发对方的日志。
- 嵌套 effect 初始先记录 `inner: 0` 再记录 `outer: 0`；点击“内层 inner +1”只新增 `inner: 1`，不新增外层日志；点击“外层 outer +1”只新增 `outer: 1`，不新增内层日志，说明内层执行结束后外层 `activeEffect` 已恢复。
- 点击“nested.value +1”后深层日志新增 `nested.value: 1`，深层区块 nested.value 变为 1；`state.nested === state.nested` 保持 true。
- 当前状态行、嵌套状态行和深层区块中的数字、文本、布尔值会随每次点击立即更新，即使 effect 日志没有新增。

## 理解题

做完后在 [理解题.md](理解题.md) 中用文字回答下面的问题；验收时会检查你的回答。

## 你可以先看

- 题目目录里的 `知识索引.md`，先背下本节的核心结论。
- `src/` 中的 `TODO` 注释和对应知识卡的正文。
