# VUE3-5.1.6 父子组件挂载顺序

知识卡：https://cordis.234.wiki/cards/b162ec8a-8d4d-47e5-9f4d-fcd2057b9a15

## 目标

通过父子组件同名的生命周期钩子，验证挂载与卸载的执行顺序。

## 运行

在仓库根目录执行：

```bash
npm run ex -- vue3-core v3-parent-child-order
```

## 任务

补全 src/OrderParent.vue 与 src/OrderChild.vue 的钩子，向 log 追加带父/子前缀的记录，核对挂载与卸载顺序。

完成后回到页面逐项检查下面的自检项；遇到问题时可以先看控制台是否有 Vue 警告。

## 自检

- [ ] 点击挂载后顺序为 父 beforeMount → 子 beforeMount → 子 mounted → 父 mounted
- [ ] 点击卸载后顺序为 父 beforeUnmount → 子 beforeUnmount → 子 unmounted → 父 unmounted
- [ ] 每次切换前清空旧日志再观察，不要只看追加后的列表

## 理解题

做完后用文字回答下面的问题，不需要写进代码；验收时会检查你的回答。

- [U1] 为什么父组件的 `beforeMount` 早于子组件的 `mounted`，而子组件的 `mounted` 又早于父组件的 `mounted`？
- [U2] 卸载顺序为什么与挂载顺序相反？

## 你可以先看

- 回看知识卡《父子组件挂载顺序》的「概念」「最小示例」与「边界与常见错误」
- 在 src/App.vue 及子组件里找到 TODO 注释，先只改 TODO 标出的部分
