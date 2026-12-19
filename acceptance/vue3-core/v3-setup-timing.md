# 验收单：v3-setup-timing

- 练习：`vue3-core/stages/01-setup/02-v3-setup-timing`
- 知识卡：VUE3-1.1.2 setup 的执行时机
- 验收版本：1

## 必过项

- [B1] 页面加载后“执行顺序”显示 `setup → beforeCreate → mounted`。
- [B2] 顺序中三个标记各出现一次，且 `beforeCreate` 位于 `setup` 与 `mounted` 之间。
- [C1] 只在 `src/App.vue` 的 TODO 范围内修改：在 `setup()` 顶层通过 `order.value` 追加 `setup`，在 `onMounted` 回调中追加 `mounted`，保留 `beforeCreate` 中已有记录和 `return { order }` 使其能被模板读取；不改 `src/main.js` 与入口页面，不引入额外依赖。

## 理解题

- [U1] 为什么 `setup` 里不能直接操作 DOM，而要把相关操作放进 `onMounted`？
  - 关键点：`setup` 执行时组件实例尚未创建、DOM 尚未挂载；`onMounted` 在挂载完成后才调用，此时可访问 DOM。
- [U2] `setup` 与 `beforeCreate` 谁先执行？`beforeCreate` 里的 `this.order` 为什么能取到 `setup` 返回的成员？
  - 关键点：`setup` 先于 `beforeCreate` 执行；`beforeCreate` 时组件实例已建立并能访问 `setup` 返回的对象成员。

## 不检查

- 页面布局、配色、字体、按钮样式和额外装饰。
- 本练习没有要求的其他生命周期钩子、路由、组件拆分或额外依赖。
