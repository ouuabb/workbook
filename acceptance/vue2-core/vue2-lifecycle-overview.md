# 验收单：vue2-lifecycle-overview

- 练习：`vue2-core/stages/05-lifecycle/32-vue2-lifecycle-overview`
- 知识卡：VUE2-5.1 生命周期总览
- 验收版本：1

## 必过项

- [B1] 首次渲染后，日志按触发顺序出现 `beforeCreate`、`created`、`beforeMount`、`mounted`；页面上探针显示 `Vue 2`。
- [B2] 点击“修改 label”后，label 在 `Vue 2` 与 `Vue 2 更新` 之间切换，日志新增 `beforeUpdate` 和 `updated` 两条。
- [B3] 点击“隐藏探针”后日志新增 `beforeDestroy` 和 `destroyed`，探针从页面移除；再次点击“显示探针”会重新出现创建与挂载阶段的钩子日志。
- [C1] 只在 `src/LifecycleProbe.vue` 中补全 `beforeCreate`、`beforeMount`、`mounted`、`beforeUpdate`、`updated`、`beforeDestroy`、`destroyed` 这些缺失钩子并向父组件上报钩子名；`beforeCreate` 时 methods 尚未初始化，需直接通过 `this.$emit('log', 'beforeCreate')` 上报（不能调用 `this.log`），其余钩子调用 `this.log('钩子名')`；不改 `App.vue`、`main.js` 和其他文件。

## 理解题

- [U1] `beforeUpdate` 与 `updated` 的触发时机有什么区别？为什么 `beforeUpdate` 执行时页面上仍是旧文字？
  - 关键点：响应式数据变化后先触发 `beforeUpdate`，此时虚拟 DOM 已重新生成但真实 DOM 尚未完成补丁；`updated` 在 DOM 更新完成后触发；所以 `beforeUpdate` 阶段页面仍显示旧内容。
- [U2] 为什么隐藏探针后再显示会重新经历创建、挂载阶段，而不是只触发挂载？
  - 关键点：模板用 `v-if` 控制探针，隐藏时组件实例被销毁；没有 `keep-alive` 缓存；再次显示时会创建一个全新的实例，因此重新走完整生命周期。

## 不检查

- 页面布局、配色、字体、日志列表的视觉样式。
- 日志最多显示 12 条这一展示限制，以及注释措辞。
