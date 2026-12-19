# 验收单：vue2-data-reactivity

- 练习：`vue2-core/stages/02-reactivity/08-vue2-data-reactivity`
- 知识卡：VUE2-2.1 data 与响应式系统边界
- 验收版本：1

## 必过项

- [B1] 点击“普通赋值新增 timeout”后，页面 `form` 预览中仍看不到 `timeout` 字段（尽管 `this.form.timeout` 已被赋值）；点击“$set 新增 timeout”后，`form` 预览立即出现 `"timeout": 30000`。
- [B2] 点击“把第一项改成 POST”后，页面“第一项”显示 `POST /api/users`，`requests` 第一项的 `method` 变为 `POST` 且 `url` 不变。
- [B3] 点击“$delete 删除 timeout”后，`form` 预览中的 `timeout` 字段消失（之前未添加时点击也不报错、页面保持可操作）。

- [C1] 在 `src/App.vue` 中用 `this.$set(this.form, 'timeout', 30000)` 实现新增、用 `this.$set(this.requests, 0, { ...this.requests[0], method: 'POST' })` 修改第一项、用 `this.$delete(this.form, 'timeout')` 删除，保留 `addTimeoutLegacy` 的反面写法与 `data` 初始结构；不引入额外依赖。

## 理解题

- [U1] 为什么直接写 `this.form.timeout = 30000` 后，控制台能读到值但页面预览不更新？
  - 关键点：Vue 2 在初始化时用 `Object.defineProperty` 把已有属性转成响应式；运行中新增的属性没有被 defineProperty 处理，不是响应式的；`this.$set` 会补上响应式定义并通知依赖更新。
- [U2] 为什么修改数组第一项要用 `this.$set(this.requests, 0, ...)`，而不是直接写 `this.requests[0].method = 'POST'`？
  - 关键点：Vue 2 对数组不通过属性拦截下标赋值（数组下标不是响应式的），直接按索引赋值不会被侦测；`$set` 通过数组的 `splice` 等方法触发依赖通知，或使用整体替换/变更方法；本练习要求用 `$set` 整体替换第一项。
- [U3] `this.$delete` 与 JavaScript 的 `delete` 运算符在删除响应式属性时有什么区别？
  - 关键点：普通 `delete` 只移除属性，不会触发 Vue 的依赖通知；`this.$delete` 删除属性后还会通知依赖更新，使页面同步移除该字段。

## 不检查

- 页面布局、配色、字体、按钮样式或额外装饰。
- 本练习没有要求的响应式原理源码实现、Vue 3 Proxy 对比或额外依赖。
