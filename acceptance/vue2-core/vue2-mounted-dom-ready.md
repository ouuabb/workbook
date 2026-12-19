# 验收单：vue2-mounted-dom-ready

- 练习：`vue2-core/stages/05-lifecycle/33-vue2-mounted-dom-ready`
- 知识卡：VUE2-5.2 mounted 与 DOM 就绪
- 验收版本：1

## 必过项

- [B1] 初始加载后页面显示“侧栏宽度：X px”，X 不为 0，且等于左侧 `aside` 元素的 `offsetWidth`。
- [B2] 隐藏布局后调整浏览器窗口大小不再报错，也没有对已销毁实例执行测量；再次显示布局时会重新测量并显示非 0 宽度。
- [C1] 只在 `src/MyLayout.vue` 的 `mounted` 与 `beforeDestroy` TODO 处补全：`mounted` 调用 `this.measure()` 并注册 `resize` 监听，`beforeDestroy` 用同一个函数引用移除该监听；不改 `App.vue`、`main.js` 和模板结构。

## 理解题

- [U1] 为什么读取侧栏宽度和绑定 `resize` 监听要放在 `mounted` 里，而不是 `created` 里？
  - 关键点：`created` 时还没有挂载真实 DOM，`this.$refs.sidebar` 不存在，无法读取 `offsetWidth`；`mounted` 时真实 DOM 已插入页面，`$refs` 可用、尺寸有效。
- [U2] 为什么 `beforeDestroy` 必须移除 `resize` 监听，而且移除时传的处理函数要与注册时是同一个引用？
  - 关键点：`window` 监听是全局的，不移除会持有已销毁组件实例，造成泄漏并在 resize 时执行已销毁实例的回调；`removeEventListener` 按函数引用（及捕获参数）匹配，传入不同引用无法移除原监听。

## 不检查

- 页面布局、配色、字体和按钮样式。
- 具体像素值是否为某个固定数；只要求与左侧 `aside` 实际宽度一致。
- 拖动窗口时宽度数值是否变化（模板中的侧栏为固定宽度）。
