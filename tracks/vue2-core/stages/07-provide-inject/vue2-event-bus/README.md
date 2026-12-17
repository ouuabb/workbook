# VUE2-7.3 事件总线（EventBus）

对应线上知识卡：[VUE2-7.3 事件总线（EventBus）](https://cordis.234.wiki/cards/90dd73dd-8bca-405b-9bfb-ba60a64f0d90)

## 目标

用一个独立的 Vue 实例作为事件总线，实现跨组件通信；并在订阅组件销毁时用同一个处理函数取消订阅。

## 运行

在仓库根目录执行：

```bash
npm install --prefix tracks/vue2-core
npm run ex -- vue2-core vue2-event-bus
```

只想换端口时加 `--port 5174`。首次运行前先安装一次依赖。

## 任务

1. 在 `ToastHost.vue` 的 `created` 中用 `bus.$on('toast', this.onToast)` 订阅消息。
2. 在 `beforeDestroy` 中用 `bus.$off('toast', this.onToast)` 取消订阅。
3. 运行后点击 App 里的三个通知按钮，确认 Toast 列表新增消息；切换“显示 / 隐藏 ToastHost”后，隐藏时不再接消息。
4. 思考：为什么 `$off` 必须传入同一个函数引用，而不是只写 `bus.$off('toast')`？把答案写在注释里。

## 自检

- 点击三种通知按钮，Toast 列表都新增对应类型的消息。
- 隐藏 ToastHost 后再点击通知按钮，再显示时不会出现隐藏期间积压的消息。
- `created` 与 `beforeDestroy` 中的处理函数引用一致。

## 理解题

做完后用文字回答下面的问题，不需要写进代码；验收时会检查你的回答。

- [U1] 为什么 `$off` 必须传入同一个函数引用，而不是只写 `bus.$off('toast')`？
- [U2] 为什么 ToastHost 销毁后还要取消订阅？

## 你可以先看

- `src/App.vue`
- `src/ToastHost.vue`
- `src/bus.js`
