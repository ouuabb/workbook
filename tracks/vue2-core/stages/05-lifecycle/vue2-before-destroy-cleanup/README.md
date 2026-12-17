# VUE2-5.4 beforeDestroy 与资源清理

对应线上知识卡：[VUE2-5.4 beforeDestroy 与资源清理](https://cordis.234.wiki/cards/ed3776e6-05dd-475a-82fa-71000d7a638c)

## 目标

在 created 中注册定时器和键盘监听，在 beforeDestroy 中成对清理，避免组件销毁后仍然执行回调。

## 运行

在仓库根目录执行：

```bash
npm install --prefix tracks/vue2-core
npm run ex -- vue2-core vue2-before-destroy-cleanup
```

只想换端口时加 `--port 5174`。首次运行前先安装一次依赖。

## 任务

1. 在 `NotificationList.vue` 的 `created` 中启动 `setInterval`，每秒 `this.$emit('tick', Date.now())`；同时注册键盘监听，按 `Escape` 时清空 toasts。
2. 在 `beforeDestroy` 中清除定时器并移除键盘监听，注意移除时传入同一个处理函数引用。
3. 运行后观察页面顶部的每秒时间戳持续更新；点击“隐藏通知组件”后，时间戳停止更新。
4. 在隐藏状态下按 Esc，确认不会报错（监听已移除）。

## 自检

- 显示通知组件时，`lastTick` 每秒更新。
- 隐藏后 `lastTick` 不再变化，说明定时器已清理。
- 按 Esc 只在通知组件显示时清空列表。

## 理解题

做完后用文字回答下面的问题，不需要写进代码；验收时会检查你的回答。

- [U1] 为什么定时器和事件监听必须在 `created` 中注册、在 `beforeDestroy` 中清理？
- [U2] 移除键盘监听时为什么必须使用与注册时相同的处理函数引用？

## 你可以先看

- `src/App.vue`
- `src/NotificationList.vue`
