# mitt 事件总线

对应线上知识卡：[VUE3-7.4.3 mitt 事件总线](https://cordis.234.wiki/cards/4a6046fe-252f-467b-a6e4-f7a53279911a)

## 目标

用同目录提供的 bus.js（on/off/emit 接口）完成跨组件事件通信，并验证组件卸载后注销监听、不再收到事件。

## 运行

在仓库根目录执行：

```bash
npm install --prefix tracks/vue3-core
npm run ex -- vue3-core v3-mitt-event-bus
```

只想换端口时加 `--port 5174`。

## 任务

1. 在 `SenderPanel.vue` 中实现点击发送：`bus.emit('item:saved', { id: nextId++ })`。
2. 在 `ListenerPanel.vue` 的 `onMounted` 中用 `bus.on('item:saved', onSaved)` 注册具名函数。
3. 在 `onUnmounted` 中用同一个函数引用 `bus.off('item:saved', onSaved)` 注销。
4. 点击发送按钮观察收到次数；点击“卸载 ListenerPanel”后再发送，确认次数不再增加；重新挂载后继续计数。

## 自检

- 挂载状态下每点一次发送，ListenerPanel 的收到次数加 1。
- 卸载后继续发送，收到次数不增加，再挂载也不补收卸载期间的事件。
- 重新挂载后，新的事件又能被收到。

## 理解题

做完后用文字回答下面的问题，不需要写进代码；验收时会检查你的回答。

- [U1] 为什么卸载 `ListenerPanel` 后必须调用 `bus.off`，而且必须传同一个函数引用？
- [U2] 为什么重新挂载后不会补收卸载期间发出的事件？

## 你可以先看

- `src/bus.js` 的 on/off/emit 实现，它模拟 mitt 的接口。
- `src/components/SenderPanel.vue` 与 `ListenerPanel.vue` 的 `TODO`。
