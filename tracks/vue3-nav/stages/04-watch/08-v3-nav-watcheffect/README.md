# VUE3-4.2 watchEffect：自动收集依赖的副作用

- 线上知识卡：[VUE3-4.2 watchEffect：自动收集依赖的副作用](https://cordis.234.wiki/cards/c13a7dd5-7eed-4d85-983c-5dc5b7963bb6)
- 练习说明：这是导航层的组块练习，按卡片里的“基本语法”和“使用边界”完成 `src/App.vue`，先让页面跑通，再对照卡片复盘。
- 运行：`npm run ex -- vue3-nav v3-nav-watcheffect`

## 任务

1. 在 `src/App.vue` 中声明 `keyword = ref("")` 与 `output = ref("")`。
2. 用 `watchEffect` 模拟搜索：回调读取 `keyword`，用 `onCleanup` 取消上一次的 `setTimeout`，并在启动新定时器时把 `output` 设为 `搜索中…`，300ms 后设置为 `结果：<keyword>`。
3. 模板提供输入框和结果区；输入后先看到“搜索中…”，稍后看到对应结果。

## 自检

- 页面初始也会执行一次：先显示 `搜索中…`，300ms 后显示 `结果：`。
- 输入 `vue` 后结果先显示 `搜索中…`，300ms 后显示 `结果：vue`。
- 快速连续输入多次时，最终只保留最后一次的结果，没有旧结果覆盖。

## 理解题

做完后在 [理解题.md](./理解题.md) 中用文字回答下面的问题；验收时会检查你的回答。

## 你可以先看

- 对应知识卡的“基本语法”与“使用边界”部分。
- `src/App.vue` 的 `TODO` 注释。
