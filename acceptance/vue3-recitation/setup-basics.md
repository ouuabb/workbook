# 验收单：setup-basics

- 练习：`vue3-recitation/stages/01-setup/02-setup-basics`
- 知识卡：VUE3R-1.1 setup 已校对
- 验收版本：1

## 必过项

- [B1] 子组件加载后 `count` 显示 1（等于传入的 `start`），`this` 区域显示 `undefined`。
- [B2] 点击“子组件 count +1”后子组件数字加 1，父组件显示收到 `change` 事件及新值。
- [B3] 点击“父组件 start +1”后父组件的 start 增加，子组件已有的 count 保持原值。
- [B4] `setup` 使用 `ref(props.start)` 创建状态，并通过 `context.emit` 触发已声明的事件。
- [B5] `fromAttrs` 从 `context.attrs` 读取父组件传入的 `data-from-parent`，页面显示“来自父组件的属性”；`hasSlot` 读取 `context.slots.default` 判断默认插槽，页面显示“已收到默认插槽”并渲染父组件传入的插槽内容。
- [B6] `mountedText` 初始为“等待挂载”，组件挂载后通过 `onMounted` 变为“已完成挂载”。
- [B7] 子组件通过 `context.expose` 暴露 `increment` 并收窄父组件通过模板 ref 可见的成员；点击“通过 expose 调用 increment”后子组件 count 增加，父组件 expose 调用区域显示调用成功；expose 后父组件通过模板 ref 读取 `childRef.value.count` 为 `undefined`，未 expose 时点击按钮提示“尚未通过 expose 收窄可见成员（count 仍可见）”。
- [C1] 只修改 `src/CounterChild.vue` 的 `setup` 内 `TODO 1`～`TODO 8` 范围；保留 `props`、`emits` 声明、脚本顶部的生命周期导入和模板，不改父组件、入口和样式。

## 理解题

- [U1] setup 的两个参数分别是什么？context 里有哪些成员，各自负责什么？
  - 关键点：setup 接收 props 和 context；context 包含 attrs（收集透传属性）、slots（父组件传入的插槽集合）、emit（触发自定义事件）、expose（暴露组件成员）。
- [U2] 为什么 setup 里的 this 是 undefined？需要操作 DOM 的逻辑应该放在哪里？
  - 关键点：Vue 把 setup 当普通函数直接调用，严格模式下普通函数直接调用没有绑定 this；此时实例还没建立、模板还没挂载，需要 DOM 的逻辑放到 onMounted。
- [U3] setup 返回的 ref 在模板和脚本里分别怎么写？
  - 关键点：返回对象提供给模板；ref 在模板顶层自动解包，脚本里仍要写 .value。
- [U4] setup 在组件初始化流程的哪个时机执行？KeepAlive 缓存后再次激活组件时 setup 会不会重新执行？
  - 关键点：组件初始化时先解析 props 和 context，再同步调用 setup；此时组件实例还没建立、模板还没挂载。setup 每个组件实例只执行一次，KeepAlive 缓存后再次激活也不会重跑。
- [U5] setup 中可以声明哪些内容？本练习实际用到了哪些、哪些没有涉及？
  - 关键点：setup 是组合式 API 的入口，用于声明响应式状态、计算属性、监听器和生命周期钩子，并返回模板需要的成员；本练习用 ref 声明响应式状态、用 onMounted 注册生命周期钩子，computed 和 watch 没有在代码中展开。

## 不检查

- 页面布局、配色、字体和额外装饰。
- 本练习没有要求的其他功能、路由或依赖。
