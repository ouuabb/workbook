# 验收单：vue2-parent-child-lifecycle-order

- 练习：`vue2-core/stages/05-lifecycle/37-vue2-parent-child-lifecycle-order`
- 知识卡：VUE2-5.6 父子组件的生命周期顺序
- 验收版本：1

## 必过项

- [B1] 首次挂载时，日志按顺序出现 `parent created`、`parent beforeMount`、`child created`、`child beforeMount`、`child mounted`、`parent mounted`。
- [B2] 点击“修改文案”后，日志按顺序出现 `parent beforeUpdate`、`child beforeUpdate`、`child updated`、`parent updated`，页面文案更新为“文案 N”。
- [B3] 点击“销毁子组件”后，日志出现 `child beforeDestroy`、`child destroyed`，父组件自身不销毁；再次点击“创建子组件”会重新出现子组件的创建与挂载日志。
- [C1] 只在 `App.vue` 与 `ChildPanel.vue` 的 TODO 处补全缺失钩子（`App.vue`：`beforeMount`、`beforeUpdate`、`updated`；`ChildPanel.vue`：`beforeMount`、`beforeUpdate`、`updated`、`beforeDestroy`、`destroyed`），并在每个钩子里通过 `this.log('parent/child 钩子名')` 上报；不改模板结构、`main.js` 和其他文件。

## 理解题

- [U1] 为什么挂载时父组件的 `beforeMount` 早于子组件，但父组件的 `mounted` 晚于子组件？
  - 关键点：父组件先完成自身创建和 `beforeMount`，然后递归挂载子组件；子组件先完成 `mounted`，父组件要等所有子组件挂载完成后才触发自己的 `mounted`。
- [U2] 为什么更新时父 `beforeUpdate` 在子 `beforeUpdate` 之前，而子 `updated` 在父 `updated` 之前？
  - 关键点：更新从父组件向子组件传播，父组件先进入更新流程；子组件完成重新渲染后先触发自己的 `updated`，父组件要等子组件更新完成后才触发 `updated`。

## 不检查

- 页面布局、配色、字体、按钮和日志列表样式。
- 日志最多显示 16 条的展示限制，以及任务中未要求补全的父组件 `beforeCreate` 等钩子。
