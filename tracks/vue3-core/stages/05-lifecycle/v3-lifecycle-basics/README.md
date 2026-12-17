# VUE3-5.1.1 生命周期钩子是什么

知识卡：https://cordis.234.wiki/cards/3ff41687-04b6-4b8c-b446-0172bc291459

## 目标

在 setup 同步执行段注册 onBeforeMount、onMounted、onUnmounted，观察钩子按生命周期时机触发。

## 运行

在仓库根目录执行：

```bash
npm run ex -- vue3-core v3-lifecycle-basics
```

## 任务

补全 src/App.vue 的 onBeforeMount、onMounted、onUnmounted，以及 src/Probe.vue 的 onMounted、onUnmounted。

完成后回到页面逐项检查下面的自检项；遇到问题时可以先看控制台是否有 Vue 警告。

## 自检

- [ ] 首屏阶段显示 mounted，日志出现 mounted 记录
- [ ] 点击「销毁子组件」后阶段仍为 mounted，日志出现子组件 unmounted 记录
- [ ] 点击「显示子组件」后日志再次出现子组件 mounted 记录

## 理解题

做完后用文字回答下面的问题，不需要写进代码；验收时会检查你的回答。

- [U1] 为什么生命周期钩子必须直接在 `setup` 同步执行段注册？
- [U2] 销毁子组件后，为什么父组件的阶段仍为 `mounted`？

## 你可以先看

- 回看知识卡《生命周期钩子是什么》的「概念」「最小示例」与「边界与常见错误」
- 在 src/App.vue 及子组件里找到 TODO 注释，先只改 TODO 标出的部分
