# 验收单：vue2-custom-directives

- 练习：`vue2-core/stages/01-template/07-vue2-custom-directives`
- 知识卡：VUE2-1.7 自定义指令
- 验收版本：1

## 必过项

- [B1] 页面首次加载后输入框自动获得焦点，`focused` 显示为 `true`，页面 `autoFocus=true`。
- [B2] 点击“切换 autoFocus 开关”关闭后，点击“销毁输入框（v-if）”再点击“重建输入框（v-if）”，新输入框不会自动聚焦，`focused` 仍为 `false`。
- [B3] 在 `autoFocus` 打开时重建输入框，输入框会自动获得焦点、`focused` 变为 `true`；`v-if` 销毁期间显示“输入框已销毁”。

- [C1] 在 `src/App.vue` 的 `directives` 中局部注册名为 `focus` 的对象写法指令，用 `inserted(el, binding)` 在 `binding.value !== false` 时调用 `el.focus()`，在 `update(el, binding)` 中当新值为真且旧值为假时再次 `el.focus()`，模板输入框加 `v-focus="autoFocus"`；开关值从 `binding.value` 读取，不改 `data` 与 `v-if` 结构，不引入额外依赖。

## 理解题

- [U1] 本练习使用的 Vue 2 自定义指令钩子名是什么？它和 Vue 3 的钩子命名有什么区别？
  - 关键点：Vue 2 的插入钩子叫 `inserted`、更新钩子叫 `update`（另有 `bind`、`componentUpdated`、`unbind`）；Vue 3 对应改为 `mounted`、`updated` 等（`beforeMount`/`mounted`/`beforeUpdate`/`updated`/`beforeUnmount`/`unmounted`）；Vue 2 没有直接复用 Vue 3 的钩子名。
- [U2] 为什么指令钩子里不能通过 `this.autoFocus` 读取开关，而必须用 `binding.value`？
  - 关键点：指令钩子函数里的 `this` 不是组件实例（不能按组件方法那样访问 data）；指令的绑定值通过第二个参数 `binding.value` 传入，本练习模板写 `v-focus="autoFocus"`，所以从 `binding` 读取开关。
- [U3] `inserted` 与 `update` 分别在什么时候执行？`v-if` 销毁再重建输入框时会触发哪一个？
  - 关键点：`inserted` 在元素插入父节点时调用，`v-if` 从 false 变 true 重建元素会再次执行 `inserted`；`update` 在组件更新、指令绑定值等变化时调用；本练习用 `inserted` 做初次聚焦，用 `update` 在 `binding.value` 从假变真时再次聚焦。

## 不检查

- 页面布局、配色、字体、按钮样式或额外装饰。
- 本练习没有要求的全局指令注册、参数修饰符处理、组件拆分或额外依赖。
