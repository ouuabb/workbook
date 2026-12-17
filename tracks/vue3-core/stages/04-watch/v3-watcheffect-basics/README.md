# VUE3-4.2.1 watchEffect 是什么

知识卡：https://cordis.234.wiki/cards/2646d34f-814e-41a1-bd5e-4fed2b8e6669

## 目标

用 watchEffect 自动收集依赖，在注册时立即执行并随依赖变化重跑。

## 运行

在仓库根目录执行：

```bash
npm run ex -- vue3-core v3-watcheffect-basics
```

## 任务

在 src/App.vue 中用 watchEffect 自动追踪 keyword 与 hits，更新 status：有关键字时为 搜索「关键字」，命中 N，否则为 空闲，命中 N；不要显式声明监听源。

完成后回到页面逐项检查下面的自检项；遇到问题时可以先看控制台是否有 Vue 警告。

## 自检

- [ ] 首屏 status 显示「空闲，命中 0」
- [ ] 输入关键字后 status 显示「搜索「xxx」，命中 0」
- [ ] 点击 +1 后 N 随 hits 增加，无论是否有关键字

## 理解题

做完后用文字回答下面的问题，不需要写进代码；验收时会检查你的回答。

- [U1] `watchEffect` 如何自动收集依赖？
- [U2] `watchEffect` 与 `watch` 在首次执行上有什么差异？

## 你可以先看

- 回看知识卡《watchEffect 是什么》的「概念」「最小示例」与「边界与常见错误」
- 在 src/App.vue 里找到 TODO 注释，先只改 TODO 标出的部分
