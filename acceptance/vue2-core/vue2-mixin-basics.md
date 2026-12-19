# 验收单：vue2-mixin-basics

- 练习：`vue2-core/stages/09-mixins-filters-plugins/51-vue2-mixin-basics`
- 知识卡：VUE2-9.1 混入 mixin 基础
- 验收版本：1

## 必过项

- [B1] 初始页面“当前提示”显示“（无）”，“提示类型”显示 `info`。
- [B2] 点击“保存并通知”后，“当前提示”变为“已保存”，“提示类型”变为 `success`。
- [B3] 点击“清除提示”后，“当前提示”恢复“（无）”。
- [C1] 只在 `src/mixins/toastMixin.js` 的 `notify` 与 `clearToast` TODO 处实现：`notify(message, type = 'info')` 写入 `toastMessage`、`toastType` 并调用 `this.$emit('toast', { message, type })`，`clearToast()` 将 `toastMessage` 清空为 `''`；不改 `src/App.vue`、入口和样式。

## 理解题

- [U1] `App.vue` 里并没有定义 `toastMessage`、`toastType` 和 `notify`，为什么模板和 `save()` 方法中可以直接使用？
  - 关键点：`App.vue` 通过 `mixins: [toastMixin]` 混入了 mixin；Vue 会把 mixin 的 `data`、`methods` 等选项合并到组件选项中并初始化到实例上；所以模板可以读取合并后的数据，`this.notify` 也能调用合并后的方法。
- [U2] `toastMixin.js` 里的 `beforeDestroy()` 调用 `this.clearToast()` 说明了 mixin 生命周期钩子的什么行为？
  - 关键点：mixin 的生命周期钩子会与组件的同名钩子合并成数组并都会执行（mixin 的通常先于组件自身钩子）；组件销毁前会自动执行 mixin 里定义的清理逻辑。

## 不检查

- 页面布局、配色、字体、按钮和提示文字样式。
- `toast` 事件的外部消费者（本练习页面没有监听者）以及未要求的 UI 展示。
