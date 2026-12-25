# 验收单：v3-watch-stop

- 练习：`vue3-core/stages/04-watch/35-v3-watch-stop`
- 知识卡：VUE3-4.1.8 watch 的 stop 与自动停止
- 验收版本：2

## 必过项

- [B1] 点击“开始监听”后修改 `count`，提示与回调执行次数 `runs` 都会更新。
- [B2] 点击“暂停监听”后修改 `count`，提示与 `runs` 保持不变；点击“恢复监听”后补跑一次，提示与 `runs` 更新。
- [B3] 点击“停止监听”后再修改 `count`，提示与 `runs` 不再更新。
- [B4] 点击“重建”后修改 `count`，提示与 `runs` 能再次更新。
- [C1] `startWatch` 中调用 `watch(count, ...)` 并把返回的停止句柄保存到 `stopWatch`；`stopIt` 调用停止句柄并清空引用；`restart` 重新调用 `startWatch`；`pauseWatch` 调用 `stopWatch.pause()`，`resumeWatch` 调用 `stopWatch.resume()`；避免未停止就重复建立 watcher，不改模板与初始状态。

## 理解题

- [U1] 停止句柄调用后还能恢复原来的监听吗？
  - 关键点：停止句柄会取消订阅且不能恢复；要恢复只能重新调用 `watch` 建立新的 watcher（即“重建”）。
- [U2] 在 `setup` 顶层创建的 watch 什么时候会自动停止？
  - 关键点：watcher 与组件实例绑定，组件卸载时会自动停止；在组件内调用停止句柄可以提前手动停止。
- [U3] `pause()` 与 `stop()` 有什么区别？暂停期间 `count` 变化后恢复会发生什么？
  - 关键点：`pause()` 只暂停触发，watcher 与依赖仍保留；暂停期间 `count` 变化先挂起，`resume()` 恢复时补跑一次并更新提示与 `runs`；`stop()` 永久移除 watcher，不能恢复，只能重新建立。

## 不检查

- 页面布局、配色、字体、按钮样式和额外装饰。
- 本练习没有要求的持久化、重试或额外依赖。
