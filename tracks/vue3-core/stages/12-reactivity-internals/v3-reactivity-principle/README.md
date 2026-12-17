# Vue 3 响应式原理是什么

对应线上知识卡：[VUE3-12.1.1 Vue 3 响应式原理是什么](https://cordis.234.wiki/cards/701fb90d-bad7-4ff6-972f-4314425967a6)

## 目标

按 Vue 3 官方响应式源码的核心流程，补全一个最小可运行的 `reactive` / `effect` / `track` / `trigger` demo，观察依赖收集、触发重跑与条件分支清理。

## 运行

在仓库根目录执行：

```bash
npm install --prefix tracks/vue3-core
npm run ex -- vue3-core v3-reactivity-principle
```

只想换端口时加 `--port 5174`。

## 任务

只改 `src/miniReactivity.js`，不要改 `src/App.vue` 的日志文案和按钮行为。

1. 实现 `cleanupEffect(effect)`：把 effect 从上一轮登记的每个依赖集合中删除，再清空 `effect.deps`。
2. 实现 `ReactiveEffect.run()`：重跑前清理，压入 `effectStack`，把 `activeEffect` 指向当前 effect，执行 `fn`，最后恢复栈顶 effect。
3. 实现 `track(target, key)`：从 `targetMap` 找到依赖集合，把当前 `activeEffect` 加进去，并登记到 `activeEffect.deps`。
4. 实现 `trigger(target, key)`：找到对应 key 的依赖集合，逐个执行其中 effect 的 `run()`。
5. 实现 `reactive(target)`：用 `proxyMap` 缓存 Proxy；`get` 中调用 `track` 并对嵌套对象返回 `reactive(value)`；`set` 中写入并在值变化后调用 `trigger`。

## 自检

- 初始页面显示 `count = 0` 和 `分支 = A`。
- 点击“count + 1”，计数日志新增 `count = 1`；点击“改 name”，计数日志不新增。
- 点击“切换分支”，分支日志新增 `分支 = B`。
- 接着点击“改 b”，分支日志新增 `分支 = Bb`；再点击“改 a”，分支日志不再新增。
- 初始的 `state.name` 不在第一个 effect 的读取路径里，修改它不会触发计数 effect。

## 理解题

做完后用文字回答下面的问题，不需要写进代码；验收时会检查你的回答。

- [U1] `targetMap` 的两层分别以什么为 key、以什么为值？`activeEffect` 在 `track` 和 `trigger` 之间起什么作用？
- [U2] `effect.run()` 每次重跑前为什么要调用 `cleanupEffect`？条件分支切换时它如何影响旧 key 的触发？
- [U3] 如果内层 effect 执行结束后把 `activeEffect` 直接设为 `null`，外层 effect 后续读取的属性会出现什么问题？`effectStack` 如何避免？

## 你可以先看

- `src/miniReactivity.js` 的 `TODO`。
- `src/App.vue` 中的两个 effect 示例。
