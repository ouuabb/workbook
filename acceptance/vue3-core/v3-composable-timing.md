# 验收单：v3-composable-timing

- 练习：`vue3-core/stages/09-composables/73-v3-composable-timing`
- 知识卡：VUE3-9.1.2 hooks 的调用时机
- 验收版本：1

## 必过项

- [B1] 面板初始显示“ticks：0”，之后每秒加 1。
- [B2] 点击“隐藏面板”时，控制台打印 `[useTicker] 已清理定时器`，且出现 `onUnmounted is called when there is no active component instance` 之类警告的情况消失。
- [B3] 点击“显示面板”后 ticks 从 0 重新计数，旧的定时器已清理、不会叠加。
- [C1] 在 `src/TickerPanel.vue` 的 `<script setup>` 顶层同步调用 `useTicker()` 并直接解构 `ticks`，删除占位变量和不再需要的 `onMounted`；不修改 `src/useTicker.js`、`src/App.vue` 和模板绑定。

## 理解题

- [U1] 为什么把 `useTicker()` 放进 `onMounted` 后，定时器仍在走但清理没有注册？
  - 关键点：`onUnmounted` 等生命周期钩子必须在 setup 同步阶段注册到当前组件实例；在 `onMounted` 回调里执行时没有活动实例上下文，注册失败并警告。
- [U2] 为什么在 composable 内部使用生命周期钩子，要求调用时机在 setup 顶层同步？
  - 关键点：生命周期钩子依赖当前活动的组件实例；异步或延迟调用会丢失实例上下文，导致钩子注册不到该组件。

## 不检查

- 页面布局、配色、字体、按钮样式和计数器文字样式。
- 练习没有要求的间隔配置、暂停恢复或额外日志。
