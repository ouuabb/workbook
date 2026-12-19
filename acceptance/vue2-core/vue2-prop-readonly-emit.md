# 验收单：vue2-prop-readonly-emit

- 练习：`vue2-core/stages/04-components/25-vue2-prop-readonly-emit`
- 知识卡：VUE2-4.4 prop 只读与子组件回传
- 验收版本：1

## 必过项

- [B1] 子组件初始草稿显示 `price=99`、`stock=5`（来自传入的 `value`）；修改价格或库存但未点击“保存并回传”时，父组件“最新值”保持不变；点击“保存并回传”后父组件最新值更新为草稿中的价格与库存。
- [B2] 点击父组件“父组件重置为 120 / 8”后，子组件草稿自动重置为价格 `120`、库存 `8`，与父组件最新值一致。
- [B3] 保存之后继续在子组件修改草稿，父组件“最新值”仍保持上次保存的值不变，直到再次点击“保存并回传”才更新（回传对象与 `localRows` 断开引用）。
- [B4] 子组件代码没有对 `value` 或 `value.price` 直接赋值；控制台没有 “Avoid mutating a prop directly” 警告。

- [C1] 在 `src/KeyValueEditor.vue` 的 `watch.value` 中把传入 `value` 深拷贝到 `localRows` 并设置 `immediate: true`；`save()` 用 `this.$emit('input', 副本)` 回传与 `localRows` 断开引用的对象；不得给 `value` 或 `value.*` 赋值；不改 `App.vue` 的 `latest` 与 `updateLatest`，不引入额外依赖。

## 理解题

- [U1] 为什么子组件编辑对象 prop 前要先深拷贝出一份 `localRows` 草稿？
  - 关键点：prop 是只读的，直接修改 `value`（或其内部字段）会改到父组件数据并触发 Vue 警告，破坏单向数据流；本地副本让编辑先停留在草稿层，点击保存时才通过事件请求父组件更新，编辑中不影响父组件。
- [U2] 为什么 `save()` 回传时还要再拷贝一份对象，而不是直接 `$emit('input', this.localRows)`？
  - 关键点：直接传 `localRows` 会让父子共享同一对象引用，父组件或子组件后续任一方修改都会影响另一方；传副本相当于发送保存时刻的快照，断开引用后子组件继续编辑草稿不会改变父组件已保存的值。
- [U3] `watch.value` 为什么要设置 `immediate: true`？不设置会出现什么现象？
  - 关键点：`immediate: true` 让 watcher 在组件创建时立即用当前 `value` 执行一次，把父组件传入的初始值拷贝到 `localRows`；不设置时首次不会执行，子组件会一直显示 `data` 里的默认 `{ price: 0, stock: 0 }`，直到父组件再次替换 `value`。
- [U4] 父组件重新传入新的 `value` 对象时，子组件草稿如何保持同步？
  - 关键点：父组件整体替换 `latest` 后，新对象通过 prop 传入触发 `watch.value`；handler 深拷贝新值到 `localRows`，草稿被重置为新传入的值；同时不会直接把原对象赋给草稿，避免共享引用。

## 不检查

- 页面布局、配色、字体、按钮样式或额外装饰。
- 本练习没有要求的深度克隆库、复杂嵌套对象编辑、表单校验或额外依赖。
