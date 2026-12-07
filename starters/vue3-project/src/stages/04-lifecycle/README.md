# 阶段 4 · 生命周期与清理

这一阶段让时钟和通知动起来，并观察组件卸载时的清理。

## 文件

- `src/stages/04-lifecycle/useClock.js`：用 `onMounted` / `onUnmounted` 管理定时器。
- `src/stages/04-lifecycle/ClockBadge.vue`：显示实时时间。
- `src/stages/08-communication/ToastStack.vue`：通知订阅与定时器清理（跨到阶段 8）。

## 重点

- 副作用必须在组件卸载时释放，否则会留下定时器和事件监听。
- `setInterval` 的返回值要在 `onUnmounted` 里清掉。
- 模板 ref 的 DOM 只有在挂载后才存在。

## 任务

1. 把 `useClock` 改成页面不可见时暂停计时。
2. 在 `StudyBoard` 挂载和卸载时各打印一条日志。
3. 临时删掉 `ToastStack` 的 `clearTimeout`，观察后再恢复。
4. 刷新或切换页面，确认没有重复定时器。

## 完成标志

时钟正常走；离开页面后不再打印计时日志；通知不会残留。

## 对应知识点

`onMounted`、`onUnmounted`、`watchEffect` 的清理、定时器/事件解绑。
