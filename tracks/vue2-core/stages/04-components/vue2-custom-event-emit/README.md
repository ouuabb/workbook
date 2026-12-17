# VUE2-4.5 自定义事件与 $emit

对应线上知识卡：[VUE2-4.5 自定义事件与 $emit](https://cordis.234.wiki/cards/741432fb-e38e-47d9-96b9-f764bb9c5048)

## 目标

在子组件中通过 `$emit` 抛出带参数的自定义事件，父组件用 `@事件名` 监听，并区分自定义 click 与原生 click。

## 运行

在仓库根目录执行：

```bash
npm install --prefix tracks/vue2-core
npm run ex -- vue2-core vue2-custom-event-emit
```

只想换端口时加 `--port 5174`。首次运行前先安装一次依赖。

## 任务

1. 在 `AppButton.vue` 的 `handleClick` 中实现：先 `this.$emit('action', { at: Date.now() })` 再 `this.$emit('click')`。
2. 运行后点击按钮，确认父组件同时增加 action 次数与 click 次数。
3. 勾选“禁用”或“加载中”，确认按钮不可点击且事件不再触发。
4. 在 `App.vue` 中额外给组件写一次 `@click.native`，观察它与自定义 click 的区别。

## 自检

- 未勾选禁用/加载时，一次点击同时增加两个计数并新增两条日志。
- 禁用/加载时按钮处于 disabled 状态，计数不变。

## 理解题

做完后用文字回答下面的问题，不需要写进代码；验收时会检查你的回答。

- [U1] 组件上的 `@click` 与 `@click.native` 分别监听什么事件？
- [U2] 为什么一次点击会增加 `action` 和 `click` 两个计数、新增两条日志？
- [U3] 为什么禁用或加载中时 `handleClick` 不会执行？
- [U4] 父组件监听 `action` 事件时为什么能拿到 `payload.at`？

## 你可以先看

- `src/App.vue`
- `src/AppButton.vue`
