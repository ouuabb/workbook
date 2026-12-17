# VUE3-5.1.4 onUnmounted 与清理

知识卡：https://cordis.234.wiki/cards/48813eac-32c9-4e16-b8cd-c675e8c69791

## 目标

在 onUnmounted 中清理定时器，观察卸载后计时停止且没有残留副作用。

## 运行

在仓库根目录执行：

```bash
npm run ex -- vue3-core v3-onunmounted
```

## 任务

在 src/Timer.vue 中补全 onMounted 与 onUnmounted，成对启动和清理 setInterval。

完成后回到页面逐项检查下面的自检项；遇到问题时可以先看控制台是否有 Vue 警告。

## 自检

- [ ] 挂载后 seconds 每秒加 1
- [ ] 点击「卸载计时器」后 seconds 停止增加，控制台没有更新已卸载组件的告警
- [ ] 点击「显示计时器」后秒数从 0 重新开始，不会出现两个定时器同时累加

## 理解题

做完后用文字回答下面的问题，不需要写进代码；验收时会检查你的回答。

- [U1] 为什么必须在 `onUnmounted` 中调用 `clearInterval`？
- [U2] 为什么重新显示计时器后不会出现两个定时器同时累加？

## 你可以先看

- 回看知识卡《onUnmounted 与清理》的「概念」「最小示例」与「边界与常见错误」
- 在 src/App.vue 及子组件里找到 TODO 注释，先只改 TODO 标出的部分
