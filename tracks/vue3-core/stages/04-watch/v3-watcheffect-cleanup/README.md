# VUE3-4.2.3 watchEffect 的清理函数

知识卡：https://cordis.234.wiki/cards/ea0630d5-833a-40fe-84c2-f1b68f25e3e0

## 目标

用 onCleanup 在下一轮执行前清理上一轮副作用，实现输入防抖。

## 运行

在仓库根目录执行：

```bash
npm run ex -- vue3-core v3-watcheffect-cleanup
```

## 任务

在 src/App.vue 中用 watchEffect((onCleanup) => ...) 实现 300ms 防抖：输入关键字后延时更新 result 为 搜索「关键字」；在同步段注册 onCleanup(() => clearTimeout(timer))，保证连续输入只保留最后一次结果。

完成后回到页面逐项检查下面的自检项；遇到问题时可以先看控制台是否有 Vue 警告。

## 自检

- [ ] 快速连续输入时，过 300ms 只看到最后一次的搜索结果
- [ ] 停止输入 300ms 后 result 更新
- [ ] 清空输入后不显示旧结果，且不残留未清理的定时器

## 理解题

做完后用文字回答下面的问题，不需要写进代码；验收时会检查你的回答。

- [U1] `onCleanup` 什么时候执行？为什么能起到防抖作用？
- [U2] 为什么必须在同步段注册 `onCleanup`？

## 你可以先看

- 回看知识卡《watchEffect 的清理函数》的「概念」「最小示例」与「边界与常见错误」
- 在 src/App.vue 里找到 TODO 注释，先只改 TODO 标出的部分
