# VUE3-5.1.3 onUpdated

知识卡：https://cordis.234.wiki/cards/71cd9e00-68da-43b9-834a-ec03eb1faed0

## 目标

用 onUpdated 读取渲染后的列表高度，并用守卫避免无变化时重复写入。

## 运行

在仓库根目录执行：

```bash
npm run ex -- vue3-core v3-onupdated
```

## 任务

在 src/App.vue 中补全 onUpdated：带守卫地读取并记录列表的 scrollHeight。

完成后回到页面逐项检查下面的自检项；遇到问题时可以先看控制台是否有 Vue 警告。

## 自检

- [ ] 首屏 runs 为 0，lastHeight 为 0
- [ ] 点击「加一行」后 lastHeight 与 runs 都增加
- [ ] 修改「备注」输入框后 runs 不变，控制台没有更新循环告警

## 理解题

做完后用文字回答下面的问题，不需要写进代码；验收时会检查你的回答。

- [U1] 为什么在 `onUpdated` 里更新 `lastHeight` 或 `runs` 之前必须先和旧值比较？
- [U2] 修改“备注”输入框也会触发 `onUpdated`，为什么此时 `runs` 不应该增加？

## 你可以先看

- 回看知识卡《onUpdated》的「概念」「最小示例」与「边界与常见错误」
- 在 src/App.vue 及子组件里找到 TODO 注释，先只改 TODO 标出的部分
