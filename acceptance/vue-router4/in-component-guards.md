# 验收单：in-component-guards

- 练习：`vue-router4/stages/04-guards/10-in-component-guards`
- 知识卡：ROUTER4-4.3 组件内守卫与组合式守卫
- 验收版本：1

## 必过项

- [B1] 在编辑器输入内容后点击“首页”，浏览器弹出确认框；点击取消则仍停留在 `/editor`，离开日志显示“已拦截，留在编辑器”。
- [B2] 同一场景在确认框中点击确认后跳到首页，“离开日志”显示“已放行”。
- [B3] 输入框为空（`dirty` 为假）时点击“首页”直接离开，不弹出确认框。
- [C1] 只在 `src/views/EditorView.vue` 的 TODO 处用现有 `dirty`、`leaveLog` 和 `window.confirm('有未保存内容，确定离开吗？')` 注册 `onBeforeRouteLeave`；取消时 `return false` 并记录拦截，确认时记录放行，`dirty` 为假时直接放行；不改路由表、`App.vue` 或其他视图，不引入额外依赖。

## 理解题

- [U1] 为什么这里用 `onBeforeRouteLeave`，而不是在路由表里注册全局 `beforeEach` 来拦截未保存草稿？
  - 关键点：`onBeforeRouteLeave` 是离开当前组件时触发的组件内守卫，能直接访问编辑器内的 `draft`、`dirty`、`leaveLog`；全局守卫不知道某个页面是否有未保存内容，容易变成全站拦截。
- [U2] 确认框选择取消后为什么必须 `return false`，而选择确认时可以继续放行？
  - 关键点：守卫返回 `false` 会取消本次导航，组件和地址保持不变；不返回 `false`（或返回 `true`）则允许导航继续，组件被卸载、跳到目标路由。

## 不检查

- 页面布局、配色、字体、输入框和日志样式。
- 本练习没有要求的自动保存、离开后恢复草稿、路由表守卫或额外依赖。
