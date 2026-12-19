# 验收单：vue2-props-required-default

- 练习：`vue2-core/stages/04-components/24-vue2-props-required-default`
- 知识卡：VUE2-4.3 props 的默认值与必填
- 验收版本：1

## 必过项

- [B1] 初始“传入 title”勾选时子组件显示标题“面板标题”，副标题显示默认“暂无副标题”，并渲染 `actions` 中的“保存”“取消”两个按钮。
- [B2] 取消“传入 title”后子组件仍能渲染，标题位置显示“（没有收到 title）”，开发环境控制台出现 required prop 缺失警告；重新勾选后标题恢复。
- [B3] `tone` 在下拉框切换为 `info` / `warn` 时无 validator 警告；切换为 `danger` 时开发环境出现 validator 警告，页面仍渲染，`toneClass` 随当前值变化。

- [C1] 在 `src/ChildPanel.vue` 的 `props` 中声明 `title`（String，`required: true`）、`subtitle`（String，默认“暂无副标题”）、`tone`（String，默认“info”，`validator` 只允许 `info`/`warn`）、`actions`（Array，默认值写成工厂函数 `() => []`）；保留模板占位与 `toneClass`，不改 `App.vue` 的传参，不引入额外依赖。

## 理解题

- [U1] 为什么数组/对象 prop 的 `default` 要写成工厂函数 `() => []`，而不能直接写 `[]`？
  - 关键点：直接写 `[]` 时所有组件实例会共享同一个数组引用，一个实例修改它会影响其他实例，造成状态串扰；工厂函数每次创建实例时调用并返回新数组，保证每个实例拥有独立的默认值。
- [U2] 设置 `required: true` 的 prop 没有传入时，Vue 会怎样？页面还能渲染吗？
  - 关键点：开发环境会打印缺失 required prop 的警告；不会抛出异常阻止组件创建；prop 值为 `undefined`，模板里用回退（如 `title || '（没有收到 title）'`）仍能渲染占位内容。
- [U3] `validator` 返回 `false` 时会发生什么？它应该写成什么样的判断？
  - 关键点：Vue 只在开发环境发出校验警告，不会阻止渲染或中断；`validator` 接收当前 prop 值并返回布尔值，本练习只允许 `info` 和 `warn`，所以传入 `danger` 时返回 `false` 并触发警告；合法值返回 `true` 不警告。

## 不检查

- 页面布局、配色、字体、按钮样式或额外装饰。
- 本练习没有要求的全局默认值配置、类型检查工具、表单库或额外依赖。
