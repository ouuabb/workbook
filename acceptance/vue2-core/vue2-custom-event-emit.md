# 验收单：vue2-custom-event-emit

- 练习：`vue2-core/stages/04-components/26-vue2-custom-event-emit`
- 知识卡：VUE2-4.5 自定义事件与 $emit
- 验收版本：1

## 必过项

- [B1] 未勾选“禁用”或“加载中”时点击子组件按钮，父组件 `action` 次数与 `click` 次数同时各增加 1，日志新增两条：一条 `action @ <时间戳>`、一条 `click`。
- [B2] 勾选“禁用”或“加载中”后子组件按钮处于不可点击状态（`disabled`），点击不会触发事件，两个计数与日志都不再变化；取消勾选后恢复可点击。
- [B3] 每次点击按钮产生的 `action` 事件带有 `{ at: Date.now() }` 载荷，父组件 `onAction` 能据其写入带时间戳的日志；`click` 事件不带载荷，`onClick` 增加 `click` 计数。

- [C1] 在 `src/AppButton.vue` 的 `handleClick` 中依次执行 `this.$emit('action', { at: Date.now() })` 与 `this.$emit('click')`；保留按钮的 `:disabled="disabled || loading"` 绑定与 `App.vue` 的事件监听、日志逻辑，不引入额外依赖。

## 理解题

- [U1] 组件上的 `@click` 与 `@click.native` 分别监听什么事件？
  - 关键点：组件上的 `@click` 监听子组件通过 `$emit('click')` 抛出的自定义事件，不会自动监听根 DOM 的原生 click；`@click.native` 监听子组件根元素的原生 DOM click 事件；本练习子组件主动 `$emit('click')`，所以父组件写 `@click="onClick"` 才能收到。
- [U2] 为什么一次点击会增加 `action` 和 `click` 两个计数、新增两条日志？
  - 关键点：子组件 `handleClick` 依次 `$emit('action', { at: Date.now() })` 和 `$emit('click')` 两个不同事件；父组件分别用 `@action="onAction"` 与 `@click="onClick"` 监听；两个监听器各自更新对应计数并 `unshift` 一条日志。
- [U3] 为什么禁用或加载中时 `handleClick` 不会执行？
  - 关键点：子组件按钮绑定了 `:disabled="disabled || loading"`；原生按钮处于 `disabled` 状态时浏览器不会派发 click 事件，所以点击不会触发 `handleClick`，也就不会继续 `$emit`。
- [U4] 父组件监听 `action` 事件时为什么能拿到 `payload.at`？
  - 关键点：`$emit` 的第一个参数是事件名，后续参数作为载荷传给监听器回调；子组件传了 `{ at: Date.now() }`，父组件 `onAction(payload)` 便能读取 `payload.at`；载荷是子组件给父组件的数据载体。

## 不检查

- 页面布局、配色、字体、按钮样式或额外装饰。
- 本练习没有要求的 `sync` 修饰符、事件总线、全局事件或额外依赖。
