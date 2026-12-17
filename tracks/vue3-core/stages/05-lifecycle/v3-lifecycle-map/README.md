# VUE3-5.1.5 组合式生命周期与选项式的对应

知识卡：https://cordis.234.wiki/cards/f2ad39de-3dda-4050-b6ad-92e80a89719b

## 目标

对照选项式与组合式钩子，把选项式写法改写为 setup 中的组合式钩子。

## 运行

在仓库根目录执行：

```bash
npm run ex -- vue3-core v3-lifecycle-map
```

## 任务

在 src/CompositionPanel.vue 中补全 setup 初始化记录与 onMounted、onBeforeUnmount，对照 src/LegacyPanel.vue 的选项式写法。

完成后回到页面逐项检查下面的自检项；遇到问题时可以先看控制台是否有 Vue 警告。

## 自检

- [ ] 点击「挂载对照组件」时组合式日志先出现 setup 记录，随后两侧都出现 mounted 对应记录
- [ ] 点击「卸载对照组件」时两侧都出现 beforeUnmount 对应记录

## 理解题

做完后用文字回答下面的问题，不需要写进代码；验收时会检查你的回答。

- [U1] 为什么组合式写法里的 `setup` 对应选项式的 `created`，而不需要单独写 `beforeCreate`/`created` 钩子？
- [U2] `onBeforeUnmount` 对应选项式生命周期里的哪个钩子？

## 你可以先看

- 回看知识卡《组合式生命周期与选项式的对应》的「概念」「最小示例」与「边界与常见错误」
- 在 src/App.vue 及子组件里找到 TODO 注释，先只改 TODO 标出的部分
