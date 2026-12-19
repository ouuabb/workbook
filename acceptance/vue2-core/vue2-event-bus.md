# 验收单：vue2-event-bus

- 练习：`vue2-core/stages/07-provide-inject/44-vue2-event-bus`
- 知识卡：VUE2-7.3 事件总线（EventBus）
- 验收版本：1

## 必过项

- [B1] 点击“成功通知”“警告通知”“信息通知”后，ToastHost 列表分别新增 `[success] 保存成功`、`[warning] 库存不足`、`[info] 同步完成`。
- [B2] 点击“隐藏 ToastHost”后再点任意通知按钮，再点“显示 ToastHost”时列表不出现隐藏期间发送的消息，控制台没有报错。
- [C1] 只在 `src/ToastHost.vue` 的 `created` 与 `beforeDestroy` TODO 处补全：`created` 用 `bus.$on('toast', this.onToast)` 订阅，`beforeDestroy` 用 `bus.$off('toast', this.onToast)` 取消订阅，两处使用同一个处理函数引用；不改 `bus.js` 和 `App.vue`。

## 理解题

- [U1] 为什么 `$off` 必须传入同一个函数引用，而不是只写 `bus.$off('toast')`？
  - 关键点：`$off(event, fn)` 只移除指定处理函数，且按函数引用匹配；只传事件名会移除该事件的所有监听，可能误删其他组件的订阅；并且匿名函数或新函数无法匹配原监听。
- [U2] 为什么 ToastHost 销毁后还要取消订阅？
  - 关键点：`bus` 是全局的独立 Vue 实例，生命周期长于组件；不取消订阅会让已销毁组件仍被回调，造成内存泄漏和残留状态；同时避免隐藏期间消息积压并在重新显示时冒出。

## 不检查

- 页面布局、配色、字体和通知列表样式。
- 通知列表的排序（最新在上）和时间戳格式。
