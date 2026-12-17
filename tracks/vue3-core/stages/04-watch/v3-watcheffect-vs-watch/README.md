# VUE3-4.2.2 watchEffect 与 watch 的区别

知识卡：https://cordis.234.wiki/cards/c8955ef4-93f3-487e-abd6-f5d9bf2bab74

## 目标

在同一页面里对比 watchEffect 的自动收集与 watch 的显式源、首次执行差异。

## 运行

在仓库根目录执行：

```bash
npm run ex -- vue3-core v3-watcheffect-vs-watch
```

## 任务

在 src/App.vue 中同时实现：1) watchEffect 更新 preview 为 GET 地址（空时为 还没有地址）；2) watch(url, (next, prev) => ...) 更新 log 为 从「旧值」改为「新值」。保留预注册状态，让首屏 preview 有值而 log 为空。

完成后回到页面逐项检查下面的自检项；遇到问题时可以先看控制台是否有 Vue 警告。

## 自检

- [ ] 首屏 preview 显示「还没有地址」，log 为空
- [ ] 输入 URL 后 preview 变为「GET ...」，watch 不会在建立时执行
- [ ] 修改 URL 后 log 记录旧值到新值的变化

## 理解题

做完后用文字回答下面的问题，不需要写进代码；验收时会检查你的回答。

- [U1] 首屏为什么 `preview` 有值而 `log` 为空？
- [U2] 为什么 `preview` 不需要显式写监听源，而 `log` 需要？

## 你可以先看

- 回看知识卡《watchEffect 与 watch 的区别》的「概念」「最小示例」与「边界与常见错误」
- 在 src/App.vue 里找到 TODO 注释，先只改 TODO 标出的部分
