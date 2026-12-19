# 验收单：v3-onunmounted

- 练习：`vue3-core/stages/05-lifecycle/42-v3-onunmounted`
- 知识卡：VUE3-5.1.4 onUnmounted 与清理
- 验收版本：1

## 必过项

- [B1] 计时器挂载后，页面“已运行：N 秒”中的数字每秒增加 1。
- [B2] 点击“卸载计时器”后数字停止增长，控制台没有对已卸载组件更新状态的告警。
- [B3] 点击“显示计时器”后秒数从 0 重新开始，并且之后仍保持每秒只加 1，不会出现两个定时器同时累加。
- [C1] 只在 `src/Timer.vue` 的 TODO 中用 `onMounted` 启动 `setInterval`、用 `onUnmounted` 调用 `clearInterval` 并将 `timer` 置为 `null`；不修改 `src/App.vue`、模板和入口文件。

## 理解题

- [U1] 为什么必须在 `onUnmounted` 中调用 `clearInterval`？
  - 关键点：`setInterval` 独立于组件实例持续运行；不清理会继续修改已卸载组件的 ref，造成副作用和定时器泄漏。
- [U2] 为什么重新显示计时器后不会出现两个定时器同时累加？
  - 关键点：每次挂载重新执行 `setup` 创建新的 `seconds` 与 `timer`；卸载时清理旧定时器，每次挂载只启动一个。

## 不检查

- 页面布局、配色、字体、按钮样式和额外装饰。
- 练习没有要求的 `onBeforeUnmount` 清理、计时精度配置或额外生命周期钩子。
