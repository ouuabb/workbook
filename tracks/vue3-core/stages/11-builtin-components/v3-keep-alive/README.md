# KeepAlive 是什么

对应线上知识卡：[VUE3-11.1.3 KeepAlive 是什么](https://cordis.234.wiki/cards/b17b3277-8c07-48ea-9fa6-084eb49d3328)

## 目标

用 `KeepAlive` 缓存 `TabA` / `TabB` 两个动态组件实例，切换页签时保留各自的计数状态。

## 运行

在仓库根目录执行：

```bash
npm install --prefix tracks/vue3-core
npm run ex -- vue3-core v3-keep-alive
```

只想换端口时加 `--port 5174`。

## 任务

1. 不改 `src/components/TabA.vue` 与 `TabB.vue` 的计数逻辑。
2. 在 `src/App.vue` 的 TODO 处用 `<KeepAlive>` 包住 `<component :is="tabs[current]" />`。
3. 保留两个页签按钮、`current` 的切换和激活样式。

## 自检

- 在 Tab A 点击“Tab A 加一”两次，切到 Tab B，再切回 Tab A；Tab A 计数仍为 2。
- 在 Tab B 点击“Tab B 加一”一次，切到 Tab A，再切回 Tab B；Tab B 计数仍为 1。
- 当前页签按钮的激活样式跟随切换。

## 理解题

做完后用文字回答下面的问题，不需要写进代码；验收时会检查你的回答。

- [U1] `include` 和 `exclude` 按组件的什么字段匹配？支持哪些写法？
- [U2] `onActivated` 与 `onDeactivated` 分别在什么时机调用？首次挂载和卸载时还会调用吗？
- [U3] `max` 达到上限后淘汰哪个实例？LRU 的“最近使用”在什么时候更新？

## 你可以先看

- `src/App.vue` 的 `TODO`。
- `src/components/TabA.vue` 与 `TabB.vue` 的计数状态。
