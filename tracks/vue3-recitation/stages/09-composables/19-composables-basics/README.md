# 组合式函数

对应线上知识卡：[VUE3R-9.1 组合式函数](https://cordis.234.wiki/cards/cb619617-2f76-4e8c-91b9-bba6b2b0cd36)

## 目标

编写 useCounter 和 useTimer，返回响应式状态与操作；分清纯状态工厂和依赖组件实例的组合式函数在调用时机、副作用清理上的区别。

## 运行

在仓库根目录执行：

```bash
npm install --prefix tracks/vue3-recitation
npm run ex -- vue3-recitation composables-basics
```

只想换端口时加 `--port 5174`。

## 任务

1. 在 `src/useCounter.js` 实现 `useCounter(initial = 0)`：用 `reactive` 以 `initial` 初始化 `count`，`computed` 计算 `double`，提供 `increment`、`reset`，返回时用 `toRefs` 展开状态，让调用方解构后仍保持响应式。
2. 在 `src/useTimer.js` 实现 `useTimer()`：用 `setInterval` 每秒给 `seconds` 加 1，`start` 执行时把 `running` 置为 `true` 并先清理旧定时器，再次调用 `start` 不会把 `seconds` 归零；`stop` 清理定时器并把 `running` 置为 `false` 且可重复调用；在函数内用 `onUnmounted(stop)` 注册卸载清理。
3. 观察 `src/App.vue` 和 `src/TimerLab.vue` 的调用位置：`App.vue` 顶层调用两次 `useCounter()`（初始值 0 和 5），`TimerLab.vue` 顶层调用一次 `useTimer()`。点击“在事件回调里调用 useCounter(10)”观察日志：`useCounter` 只创建 `reactive` 和 `computed`，是不依赖组件实例的纯状态工厂，放在事件回调或定时器里也能工作；`useTimer` 在函数内调用 `onUnmounted`，依赖组件实例，需要写在 `script setup` 顶层。
4. 观察模块级共享状态演示：`src/useSharedCounter.js` 把状态建在模块顶层，`App.vue` 里两次调用 `useSharedCounter()` 读取同一份 `count`，点击任一实例的 `+1` 或 `reset` 两个面板同时变化。
5. 观察卸载清理：计时运行时点击“卸载计时器面板”，日志应出现 `running=false`，说明 `useTimer` 内部的 `onUnmounted(stop)` 已执行；点击“重新挂载计时器面板”后 `seconds` 从 0 开始且未运行。

## 自检

- 页面初始第一个计数器 count 0、double 0，第二个计数器 count 5、double 10，定时器 seconds 为 0、运行中为“否”，共享状态实例 A 和 B 的 count 都是 0。
- 点击第一个计数器 +1 后第一个变为 1、double 2，第二个计数器保持不变；点击第一个 reset 后它回到 0、double 0，第二个计数器仍为 5。
- 点击“在事件回调里调用 useCounter(10)”后日志出现 `count=10，double=20`。
- 点击任一共享状态实例的 +1，实例 A 和 B 的 count 同时加 1；点击 reset 后两者同时回到 0。
- 点击“开始计时”后 seconds 每秒加 1，运行中变为“是”；运行中点击“再次调用 start”后旧定时器被清理、seconds 继续累加且每秒只加 1（不归零），运行中仍为“是”。
- 点击“停止计时”后 seconds 不再变化、运行中变为“否”，重复点击停止没有报错。
- 计时运行时点击“卸载计时器面板”，日志出现 `计时器面板卸载：running=false`；重新挂载后 seconds 为 0、运行中为“否”。

## 理解题

做完后在 [理解题.md](理解题.md) 中用文字回答下面的问题；验收时会检查你的回答。

## 你可以先看

- 题目目录里的 `知识索引.md`，先背下本节的核心结论。
- `src/` 中的 `TODO` 注释和对应知识卡的正文。
