# VUE3-4.1.3 watch 的 new 与 old

知识卡：https://cordis.234.wiki/cards/419a25ca-4275-4bad-8b03-27610be0ddc6

## 目标

在 watch 回调里使用 newValue 与 oldValue，区分原始值源和对象源的新旧值行为。

## 运行

在仓库根目录执行：

```bash
npm run ex -- vue3-core v3-watch-new-old
```

## 任务

在 src/App.vue 中补全 watch(page, (next, prev) => ...)：更新 lastPage 为 prev（prev 为 undefined 时用 1），并更新 dir 为 前进（next > prev）或 后退，首次加载保持 lastPage=1、dir=—，不要显示 undefined。

完成后回到页面逐项检查下面的自检项；遇到问题时可以先看控制台是否有 Vue 警告。

## 自检

- [ ] 首次加载显示当前第 1 页、上一页是第 1 页、方向为 —
- [ ] 点击下一页后 lastPage 变为上一页，方向显示前进
- [ ] 点击上一页后 lastPage 为原来那一页，方向显示后退

## 理解题

做完后用文字回答下面的问题，不需要写进代码；验收时会检查你的回答。

- [U1] 首次触发 watch 回调时 `prev` 为什么可能是 `undefined`？应如何处理？
- [U2] 如何区分“前进”和“后退”？首次加载为什么应保持方向为“—”？

## 你可以先看

- 回看知识卡《watch 的 new 与 old》的「概念」「最小示例」与「边界与常见错误」
- 在 src/App.vue 里找到 TODO 注释，先只改 TODO 标出的部分
