# VUE3-7.4 跨层级通信：provide/inject 与事件总线

- 线上知识卡：[VUE3-7.4 跨层级通信：provide/inject 与事件总线](https://cordis.234.wiki/cards/80761026-1aee-4ce8-a02e-329889bcf0f1)
- 练习说明：这是导航层的组块练习，按卡片里的“基本语法”和“使用边界”完成 `src/App.vue`，先让页面跑通，再对照卡片复盘。
- 运行：`npm run ex -- vue3-core v3-nav-provide-inject`

## 任务

1. 在 `src/App.vue` 中用 `ref` 声明 `theme`，用 `provide` 提供 `theme` 与 `toggleTheme`。
2. 创建 `Grandchild` 插槽展示并注入 `theme`，点击按钮调用 `toggleTheme`。
3. 页面显示当前主题；点击按钮在 `light` 与 `dark` 之间切换。

## 自检

- 初始显示 `light`，点击按钮后变为 `dark`。
- 再次点击恢复 `light`。

## 理解题

做完后在 [理解题.md](./理解题.md) 中用文字回答下面的问题；验收时会检查你的回答。

## 你可以先看

- 对应知识卡的“基本语法”与“使用边界”部分。
- `src/App.vue` 的 `TODO` 注释。
