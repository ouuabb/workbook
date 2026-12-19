# 验收单：vue2-before-destroy-cleanup

- 练习：`vue2-core/stages/05-lifecycle/35-vue2-before-destroy-cleanup`
- 知识卡：VUE2-5.4 beforeDestroy 与资源清理
- 验收版本：1

## 必过项

- [B1] 显示通知组件时，页面“lastTick”每秒更新为新的时间戳；点击“隐藏通知组件”后，lastTick 停止变化（定时器已清理）。
- [B2] 通知组件显示时按 `Esc` 会清空通知列表并显示“暂无通知”；隐藏后再按 `Esc` 不会报错，也不影响页面状态。
- [C1] 只在 `src/NotificationList.vue` 的 `created` 与 `beforeDestroy` TODO 处补全：`created` 启动每秒触发 `tick` 的定时器并注册键盘监听，`beforeDestroy` 清除定时器并用同一个处理函数引用移除键盘监听；不改 `App.vue`。

## 理解题

- [U1] 为什么定时器和事件监听必须在 `created` 中注册、在 `beforeDestroy` 中清理？
  - 关键点：定时器和全局/文档事件监听不由组件生命周期自动回收；组件销毁后它们仍可能触发回调，导致报错或内存泄漏；成对注册与清理才能保证隐藏（`v-if` 销毁）后不再执行。
- [U2] 移除键盘监听时为什么必须使用与注册时相同的处理函数引用？
  - 关键点：`removeEventListener` 按函数引用和捕获参数匹配，每次创建新函数或重新绑定都不同，无法移除原监听；不移除则隐藏后按 Esc 仍会调用旧实例逻辑或报错。

## 不检查

- 页面布局、配色、字体、按钮和列表样式。
- 时间戳格式、通知项的具体视觉呈现，以及本练习未要求的其他资源清理。
