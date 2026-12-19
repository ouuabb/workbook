# 验收单：v3-teleport

- 练习：`vue3-core/stages/11-builtin-components/81-v3-teleport`
- 知识卡：VUE3-11.1.1 Teleport 是什么
- 验收版本：1

## 必过项

- [B1] 点击“打开弹窗”后，页面出现“这是一个弹窗”，弹窗状态显示“已打开”。
- [B2] 弹窗打开时，`.modal-overlay` 的父元素是 `#modal-root`，不是 `#app` 的后代。
- [B3] 点击弹窗内“关闭”后，弹窗消失，`#modal-root` 为空，状态显示“已关闭”。
- [C1] `src/App.vue` 用 `<Teleport to="#modal-root">` 包裹现有弹窗并保留 `v-if`；`index.html` 保留 `#modal-root`；打开/关闭事件与 `showModal` 状态保持不变。

## 理解题

- [U1] Teleport 改变的是真实 DOM 位置还是组件的逻辑父子关系？
  - 关键点：只改变真实 DOM 位置；逻辑父子关系、props、事件、provide/inject 与 scoped 样式作用域保持原样。
- [U2] `disabled` 分别为 `true`、`false` 时，Teleport 的内容渲染在哪里？
  - 关键点：`disabled` 为 `true` 时渲染在原位置；为 `false` 时渲染到 `to` 指向的目标。
- [U3] `defer` 在什么时序场景下有用？目标节点需要满足什么条件？
  - 关键点：目标也由 Vue 渲染且在 Teleport 之后出现时使用；目标须与 Teleport 在同一个挂载或更新周期内出现。

## 不检查

- 页面布局、配色、字体、弹窗尺寸和动画样式。
- 没有要求的嵌套 Teleport、SSR 或目标容器动态切换。
