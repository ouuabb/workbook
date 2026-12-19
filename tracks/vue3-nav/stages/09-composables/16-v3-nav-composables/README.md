# VUE3-9.1 组合式函数：把逻辑装进 use 函数

- 线上知识卡：[VUE3-9.1 组合式函数：把逻辑装进 use 函数](https://cordis.234.wiki/cards/95d9dd29-46dc-477d-946d-fd5e67740f95)
- 练习说明：这是导航层的组块练习，按卡片里的“基本语法”和“使用边界”完成 `src/App.vue`，先让页面跑通，再对照卡片复盘。
- 运行：`npm run ex -- vue3-nav v3-nav-composables`

## 任务

1. 补全 `src/composables/useCounter.js`，导出 `useCounter(initial = 0)`，返回 `count`、`increment`、`reset`、`double`；其中 `double` 用 `computed` 从 `count` 派生。
2. 在 `src/App.vue` 中调用两次 `useCounter`（初始值分别为 0 和 10），分别显示两个计数与各自的两倍值。
3. 两组按钮独立操作各自的计数器，互不干扰。

## 自检

- 初始左侧计数 0、两倍 0；右侧计数 10、两倍 20。
- 点击左侧“加一”后左侧计数变 1、两倍变 2，右侧保持 10、两倍 20。
- 点击右侧“重置”后右侧恢复 10、两倍 20。

## 理解题

做完后在 [理解题.md](./理解题.md) 中用文字回答下面的问题；验收时会检查你的回答。

## 你可以先看

- 对应知识卡的“基本语法”与“使用边界”部分。
- `src/App.vue` 的 `TODO` 注释。
