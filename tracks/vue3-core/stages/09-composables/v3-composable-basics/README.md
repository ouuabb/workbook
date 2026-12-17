# 自定义 hooks 是什么

对应线上知识卡：[VUE3-9.1.1 自定义 hooks 是什么](https://cordis.234.wiki/cards/e4ee053e-5a88-4292-8d08-26eab4665190)

## 目标

在 `src/useCounter.js` 中写一个 `useCounter(step)` 组合式函数，把响应式状态和操作一起返回；组件只负责调用与解构。

## 运行

在仓库根目录执行：

```bash
npm install --prefix tracks/vue3-core
npm run ex -- vue3-core v3-composable-basics
```

只想换端口时加 `--port 5174`。

## 任务

1. 在 `src/useCounter.js` 中创建 `count`（初始 `0`）与 `double`（`count * 2`）。
2. 实现 `inc()`，调用一次让 `count` 增加 `step`（默认 `1`）。
3. 返回 `{ count, double, inc }`，删掉占位返回值。
4. 不改模板、入口和样式，完成后页面显示可用的计数。

## 自检

- 初始 `count` 是 `0`，`double` 是 `0`。
- 点击“加 2”后 `count` 变为 `2`，`double` 变为 `4`。
- 组件里只调用一次 `useCounter(2)`，解构后模板无需写 `.value`。

## 理解题

做完后用文字回答下面的问题，不需要写进代码；验收时会检查你的回答。

- [U1] 为什么 `useCounter` 返回普通对象里的 ref，组件解构后在模板里仍不用写 `.value`？
- [U2] 为什么 `double` 应由 `computed` 从 `count` 派生，而不是在 `inc()` 里手动同步两个变量？

## 你可以先看

- `src/useCounter.js` 和 `src/App.vue` 的 `TODO` 注释。
- 对应知识卡的“最小示例”和“边界与常见错误”部分。
