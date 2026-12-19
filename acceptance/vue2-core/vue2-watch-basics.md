# 验收单：vue2-watch-basics

- 练习：`vue2-core/stages/03-computed-watch/17-vue2-watch-basics`
- 知识卡：VUE2-3.6 watch 的基本用法
- 验收版本：1

## 必过项

- [B1] 点击“切换请求”后日志出现一条 `切换 req-1 → req-2`，`dirty` 变为 `false`；再点一次日志追加 `切换 req-2 → req-1`。
- [B2] 在 URL 输入框输入内容后 `dirty` 变为 `true`。
- [B3] 点击“启动临时监听”后在 URL 输入框输入内容，`tempLog` 显示 `临时监听：<当前输入值>` 并随输入变化；点击“停止临时监听”后继续输入，`tempLog` 不再变化。

- [C1] 在 `src/App.vue` 中 `watch.requestId(nextId, previousId)` 往 `this.log` push `'切换 ' + previousId + ' → ' + nextId` 并置 `dirty = false`，`watch.draftUrl()` 置 `dirty = true`；`startTempWatch` 用 `this.$watch('draftUrl', ...)` 注册并保存取消函数到 `stopTemp`，`stopTempWatch` 调用它并置空；不改 `data` 初值与模板，不引入额外依赖。

## 理解题

- [U1] `watch.requestId(nextId, previousId)` 的两个参数分别是什么？日志为什么按“旧 → 新”拼接？
  - 关键点：监听回调的第一个参数是新值，第二个参数是变化前的旧值；本练习把 `previousId` 与 `nextId` 按箭头顺序拼接成 `切换 旧 → 新`，以反映变化方向，参数位置不能颠倒。
- [U2] `this.$watch` 的返回值是什么？为什么 `startTempWatch` 要把它保存到 `stopTemp`？
  - 关键点：`this.$watch` 返回一个取消监听的函数；调用该函数即可注销这次监听；必须保存引用，`stopTempWatch` 才能在点击“停止临时监听”时调用它并置空，否则无法停止回调。
- [U3] 选项式 `watch` 与在方法里手动 `this.$watch` 各适合什么场景？
  - 关键点：选项式 `watch` 在组件创建时静态注册，写法集中、随组件销毁自动清理；`this.$watch` 可在运行时按需动态注册（如点击“启动”按钮后），适合临时监听，但需要手动保存并调用返回的取消函数来停止。

## 不检查

- 页面布局、配色、字体、按钮样式或额外装饰。
- 本练习没有要求的深度监听、`immediate`、组件拆分或额外依赖。
