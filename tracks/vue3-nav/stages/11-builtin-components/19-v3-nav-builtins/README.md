# VUE3-11.1 内置组件：Teleport、Suspense、KeepAlive

- 线上知识卡：[VUE3-11.1 内置组件：Teleport、Suspense、KeepAlive](https://cordis.234.wiki/cards/c153b536-6ae7-456c-ac63-66a96536649e)
- 练习说明：这是导航层的组块练习，按卡片里的“基本语法”和“使用边界”完成 `src/App.vue`，先让页面跑通，再对照卡片复盘。
- 运行：`npm run ex -- vue3-nav v3-nav-builtins`

## 任务

1. 在 `src/App.vue` 中用 `showModal` 控制弹窗，把弹窗内容放进 `<Teleport to="body">`，弹窗元素保留 `modal` 类。
2. `TabA`、`TabB` 已提供（各含一个输入框）；用 `<KeepAlive>` 包住 `<component :is="current" />`，切换标签后返回时输入内容保留。
3. 用 `defineAsyncComponent` 加载 `AsyncPanel.vue`，在 `AsyncPanel.vue` 顶层用 `await` 模拟异步，并用 `<Suspense>` 包裹，`#fallback` 显示“加载中…”。

## 自检

- 点击“打开弹窗”后弹窗出现在 `body` 下而不是 `#app` 内，点击“关闭弹窗”后消失。
- 在 TabA 输入 `abc` 后切到 TabB 再切回 TabA，输入框仍为 `abc`。
- 刷新页面后先看到“加载中…”，随后显示 `异步内容已加载`。

## 理解题

做完后在 [理解题.md](./理解题.md) 中用文字回答下面的问题；验收时会检查你的回答。

## 你可以先看

- 对应知识卡的“基本语法”与“使用边界”部分。
- `src/App.vue` 的 `TODO` 注释。
