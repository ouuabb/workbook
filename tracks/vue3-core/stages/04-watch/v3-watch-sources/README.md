# VUE3-4.1.2 watch 的四种源

知识卡：https://cordis.234.wiki/cards/28a8c71d-ec3c-4ff4-8039-868b0c5c9df9

## 目标

分别用 ref 源、getter 源和数组源建立 watch，理解不同源的回调触发范围。

## 运行

在仓库根目录执行：

```bash
npm run ex -- vue3-core v3-watch-sources
```

## 任务

在 src/App.vue 中补全三条 watch：1) 监听 keyword，回调向 logs 追加「ref: 新值」；2) 用 getter 监听 () => filters.method，回调追加「method: 旧值 → 新值」；3) 用数组源 [keyword, () => filters.okOnly] 监听，回调追加「array: 关键字 / okOnly」。

完成后回到页面逐项检查下面的自检项；遇到问题时可以先看控制台是否有 Vue 警告。

## 自检

- [ ] 切换 method 下拉框时只追加 method 日志，不出现 ref 或 array 日志
- [ ] 切换「只看成功」时只追加 array 日志
- [ ] 输入关键字时追加 ref 与 array 日志，不出现 method 日志

## 理解题

做完后用文字回答下面的问题，不需要写进代码；验收时会检查你的回答。

- [U1] getter 源与 ref 源的监听范围有什么不同？
- [U2] 数组源的回调参数是什么？何时触发？

## 你可以先看

- 回看知识卡《watch 的四种源》的「概念」「最小示例」与「边界与常见错误」
- 在 src/App.vue 里找到 TODO 注释，先只改 TODO 标出的部分
