# 验收单：v3-mitt-event-bus

- 练习：`vue3-core/stages/07-component-communication/66-v3-mitt-event-bus`
- 知识卡：VUE3-7.4.3 mitt 事件总线
- 验收版本：1

## 必过项

- [B1] `ListenerPanel` 挂载状态下，每次点击“发送 item:saved”，`收到次数` 加 1。
- [B2] 点击“卸载 ListenerPanel”后再发送多次，收到次数保持不变；重新挂载后从 0 重新计数，且不补收卸载期间发出的事件。
- [C1] 在 `src/components/SenderPanel.vue` 中调用 `bus.emit('item:saved', { id: nextId++ })`；在 `src/components/ListenerPanel.vue` 的 `onMounted` 中用同一具名函数引用注册 `bus.on('item:saved', onSaved)`，在 `onUnmounted` 中用该引用注销 `bus.off('item:saved', onSaved)`；不改 `src/bus.js` 接口和 `src/App.vue` 的切换逻辑。

## 理解题

- [U1] 为什么卸载 `ListenerPanel` 后必须调用 `bus.off`，而且必须传同一个函数引用？
  - 关键点：总线上的监听独立于组件生命周期，卸载不会自动移除；不移除会继续被触发并操作已卸载组件、造成泄漏。`off` 按函数引用匹配删除，传新函数或匿名函数删不掉原监听。
- [U2] 为什么重新挂载后不会补收卸载期间发出的事件？
  - 关键点：卸载期间监听已注销，事件发出时没有对应监听；总线不缓存或重放事件，重新挂载只注册新监听。

## 不检查

- 页面布局、配色、字体和按钮样式。
- 练习没有要求的其他事件名、mitt 包安装或额外参数校验。
