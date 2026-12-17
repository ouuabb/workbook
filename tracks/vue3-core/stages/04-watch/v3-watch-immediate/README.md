# VUE3-4.1.4 watch 的 immediate

知识卡：https://cordis.234.wiki/cards/2a4d3303-a5b5-4bbe-b55d-46dfd3bc58e7

## 目标

用 immediate 让初始化与后续变化复用同一段同步逻辑。

## 运行

在仓库根目录执行：

```bash
npm run ex -- vue3-core v3-watch-immediate
```

## 任务

在 src/App.vue 中用 { immediate: true } 监听 source，回调把 source.name 同步进 draft.name，并让 runs 加 1；实现首次进入和点击「切换数据源」复用同一段同步逻辑。

完成后回到页面逐项检查下面的自检项；遇到问题时可以先看控制台是否有 Vue 警告。

## 自检

- [ ] 首屏草稿显示「旧名字」，runs 显示 1 次
- [ ] 点击「切换数据源」后草稿变为「另一个集合」，runs 增加

## 理解题

做完后用文字回答下面的问题，不需要写进代码；验收时会检查你的回答。

- [U1] `immediate: true` 起了什么作用？
- [U2] 为什么不要在 `setup` 里手动再调用一次同步函数？

## 你可以先看

- 回看知识卡《watch 的 immediate》的「概念」「最小示例」与「边界与常见错误」
- 在 src/App.vue 里找到 TODO 注释，先只改 TODO 标出的部分
