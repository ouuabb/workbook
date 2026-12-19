# 验收单：vue2-inherit-attrs-single-root

- 练习：`vue2-core/stages/04-components/29-vue2-inherit-attrs-single-root`
- 知识卡：VUE2-4.8 inheritAttrs 与多根节点限制
- 验收版本：1

## 必过项

- [B1] 父组件传入的 `id="search-input"`、`data-testid="search"`、`aria-label="搜索关键字"`、`placeholder="输入关键字后按回车"` 通过 `v-bind="$attrs"` 落在内部 `input` 上，而不是外层 `div` 上；在 input 输入内容时父组件“关键字”同步更新。
- [B2] 子组件保持唯一根节点 `div.search-wrap`；父组件传入的 `class="search-input"` 按 Vue 2 规则合并到根元素（`class`/`style` 不进入 `$attrs`），外层 wrapper 上不出现重复的 `id`、`data-testid`、`aria-label`。
- [B3] 撤销多根节点实验后子组件只有一个根元素，控制台没有 “Multiple root nodes” 相关警告；多根实验期间出现的警告在撤销后消失。

- [C1] 在 `src/SearchPanel.vue` 中保持唯一根节点 `div.search-wrap`，在内部 `input` 上加 `v-bind="$attrs"`，保留 `inheritAttrs: false`、`props.value` 与 `onInput` 的事件回传；多根节点实验完成后必须撤销，最终文件仍为单根；不改 `App.vue` 的传参，不引入额外依赖。

## 理解题

- [U1] 为什么 `class` 和 `style` 不会出现在 `$attrs` 里？`inheritAttrs: false` 对它们有影响吗？
  - 关键点：Vue 2 的 `$attrs` 明确排除 `class` 和 `style`，它们走独立的 class/style 合并逻辑；无论 `inheritAttrs` 是否关闭，`class`/`style` 都合并到组件根元素；所以 `v-bind="$attrs"` 只能把 `id`、`data-testid`、`aria-label`、`placeholder` 等普通属性转发到内部 input，无法把 class 送过去。
- [U2] `inheritAttrs: false` 与 `v-bind="$attrs"` 配合解决了什么问题？
  - 关键点：`inheritAttrs: false` 阻止未声明属性自动落到根 `div`；再在内部 `input` 上写 `v-bind="$attrs"`，把这些属性精准转发到真正需要它们的表单元素；根元素不会残留重复属性，子组件可完全控制属性落点。
- [U3] Vue 2 的组件为什么只能有一个根节点？多根节点会发生什么？
  - 关键点：Vue 2 组件渲染结果必须是单个根 vnode，挂载、props/attrs 继承和 diff 都以这个根元素为基准；模板里出现并列根节点会触发 “Multiple root nodes” 警告/编译错误；Vue 3 才通过 Fragment 支持多根节点。
- [U4] 为什么本练习的 `v-model="keyword"` 在把 `$attrs` 绑到内部 input 后仍能工作？
  - 关键点：`v-model` 在组件上会传 `value` prop（已声明）和 `input` 监听器；`value` 由 `SearchPanel` 的 `props.value` 接收，监听器经 `$listeners`/模板 `@input` 关系最终由子组件 `$emit('input', event.target.value)` 回传；内部 input 的 `@input="onInput"` 监听原生输入并发出组件 `input` 事件。

## 不检查

- 页面布局、配色、字体、按钮样式或额外装饰。
- 本练习没有要求的多根组件方案、函数式组件、渲染函数或额外依赖。
