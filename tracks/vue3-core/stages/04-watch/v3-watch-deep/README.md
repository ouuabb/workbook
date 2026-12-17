# VUE3-4.1.5 watch 的 deep

知识卡：https://cordis.234.wiki/cards/9b4f5204-d7c4-4f97-bb56-476f635ee26b

## 目标

用 deep 监听 ref 内部对象的嵌套变化，理解浅层监听的局限。

## 运行

在仓库根目录执行：

```bash
npm run ex -- vue3-core v3-watch-deep
```

## 任务

在 src/App.vue 中用 { deep: true } 监听 draft，修改 draft.value.url 或向 draft.value.params 添加一项时把 dirty 置为 true；可在注释里说明不加 deep 时为什么收不到内部修改。

完成后回到页面逐项检查下面的自检项；遇到问题时可以先看控制台是否有 Vue 警告。

## 自检

- [ ] 首屏显示「尚无修改」
- [ ] 修改 URL 后显示「有未保存修改」
- [ ] 点击「加参数」后显示「有未保存修改」

## 理解题

做完后用文字回答下面的问题，不需要写进代码；验收时会检查你的回答。

- [U1] 不加 `deep` 时为什么收不到 `draft.value.url` 或 `params.push` 的变化？
- [U2] `deep: true` 的代价与边界是什么？

## 你可以先看

- 回看知识卡《watch 的 deep》的「概念」「最小示例」与「边界与常见错误」
- 在 src/App.vue 里找到 TODO 注释，先只改 TODO 标出的部分
