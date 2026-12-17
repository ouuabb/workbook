# Suspense 是什么

对应线上知识卡：[VUE3-11.1.2 Suspense 是什么](https://cordis.234.wiki/cards/0d7eec72-c525-4fdf-8e78-f068a9d6abc2)

## 目标

用 `Suspense` 在 `AsyncPanel` 的异步 setup 完成前显示 fallback，完成后显示内容，并观察再次加载时的状态切换。

## 运行

在仓库根目录执行：

```bash
npm install --prefix tracks/vue3-core
npm run ex -- vue3-core v3-suspense
```

只想换端口时加 `--port 5174`。

## 任务

1. 不改 `src/components/AsyncPanel.vue` 的 1200ms 延迟和“异步组件加载完成”文案。
2. 在 `src/App.vue` 的 TODO 处用 `<Suspense>` 包住 `<AsyncPanel v-if="show" />`，在 `#fallback` 槽里显示“加载中…”。
3. 保留按钮的显示/隐藏与再次加载逻辑：隐藏后再次点击“加载异步组件”，应再次看到 fallback。

## 自检

- 首次打开页面，先看到“加载中…”，约 1.2 秒后看到“异步组件加载完成”。
- 点击“隐藏异步组件”后面板隐藏；点击“加载异步组件”后先出现“加载中…”，约 1.2 秒后出现“异步组件加载完成”。
- “加载中…”与“异步组件加载完成”不同时出现。

## 理解题

做完后用文字回答下面的问题，不需要写进代码；验收时会检查你的回答。

- [U1] `Suspense` 的 `fallback` 插槽在什么时机显示？默认内容完成后它还在吗？
- [U2] 哪些组件会成为 `Suspense` 的异步依赖？等待范围覆盖到哪里？
- [U3] `Suspense` 已经完成后，什么变化会让它重新进入挂起状态？`timeout` 控制什么？

## 你可以先看

- `src/App.vue` 的 `TODO`。
- `src/components/AsyncPanel.vue` 的顶层 `await`。
