# 验收单：v3-parent-child-order

- 练习：`vue3-core/stages/05-lifecycle/44-v3-parent-child-order`
- 知识卡：VUE3-5.1.6 父子组件挂载顺序
- 验收版本：1

## 必过项

- [B1] 点击“挂载”后，日志顺序为 父 beforeMount → 子 beforeMount → 子 mounted → 父 mounted。
- [B2] 点击“卸载”后，日志顺序为 父 beforeUnmount → 子 beforeUnmount → 子 unmounted → 父 unmounted。
- [C1] 只在 `src/OrderParent.vue` 与 `src/OrderChild.vue` 的 `setup` 中注册各自钩子并向 `props.log` 追加带“父/子”前缀的记录；不修改 `src/App.vue` 中的切换与清空日志逻辑。

## 理解题

- [U1] 为什么父组件的 `beforeMount` 早于子组件的 `mounted`，而子组件的 `mounted` 又早于父组件的 `mounted`？
  - 关键点：父组件先创建并渲染子组件；子组件先完成自身挂载，之后父组件才完成挂载并触发父 `mounted`。
- [U2] 卸载顺序为什么与挂载顺序相反？
  - 关键点：父组件先触发 `beforeUnmount`，再卸载子组件；子组件先完成 `unmounted`，父组件最后才完成 `unmounted`。

## 不检查

- 页面布局、配色、字体和日志列表样式。
- 练习没有要求的其他生命周期钩子或额外日志内容。
