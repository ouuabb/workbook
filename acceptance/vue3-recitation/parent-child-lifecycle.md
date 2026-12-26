# 验收单：parent-child-lifecycle

- 练习：`vue3-recitation/stages/05-lifecycle/12-parent-child-lifecycle`
- 知识卡：VUE3R-5.2 父子组件顺序
- 验收版本：1

## 必过项

- [B1] 页面加载后日志顺序为：父 beforeMount → 子 beforeMount → 子 mounted → 父 mounted。
- [B2] 点击“父 count +1”后日志按顺序新增：父 beforeUpdate → 子 beforeUpdate → 子 updated → 父 updated。
- [B3] 点击“隐藏父组件（卸载）”后日志按顺序新增：父 beforeUnmount → 子 beforeUnmount → 子 unmounted → 父 unmounted。
- [B4] 子组件挂载后显示“子组件已挂载（DOM 可读）”；点击“重新挂载父组件”后再次按挂载顺序出现父子日志。
- [B5] 代码检查：`src/ParentBox.vue` 在 setup 中通过六个组合式生命周期 API 注册父钩子，`src/OrderChild.vue` 在 setup 中通过六个组合式生命周期 API 注册子钩子；父钩子由 `ParentBox.vue` 承载，卸载按钮由 `App.vue` 切换 `ParentBox` 的显示。
- [C1] 只修改 `src/ParentBox.vue` 和 `src/OrderChild.vue` 中 `TODO` 标记的代码范围；保留 `App.vue`、模板、入口和样式，不引入额外依赖。

## 理解题

- [U1] 父组件挂载和卸载时，父与子的生命周期顺序分别是什么？
  - 关键点：挂载：父 onBeforeMount → 子 onBeforeMount → 子 onMounted → 父 onMounted；卸载：父 onBeforeUnmount → 子 onBeforeUnmount → 子 onUnmounted → 父 onUnmounted。
- [U2] 父组件更新时，父与子的生命周期顺序是什么？
  - 关键点：父 onBeforeUpdate → 子 onBeforeUpdate → 子 onUpdated → 父 onUpdated。
- [U3] 为什么父组件 onMounted 执行时子组件已完成挂载？
  - 关键点：钩子顺序按组件树逐层递归执行，同步子组件先完成挂载，父组件才执行 onMounted；父组件 onBeforeUnmount 执行时子组件尚未卸载。
- [U4] 多层嵌套或递归组件时，父子钩子顺序按什么规则展开？
  - 关键点：顺序按组件树逐层递归执行：挂载时父 beforeMount 向下、子 mounted 向上，卸载时父 beforeUnmount 向下、子 unmounted 向上。
- [U5] 异步子组件或 Suspense 内的组件树，对父组件 onMounted 和卸载顺序有什么边界？
  - 关键点：上述顺序针对同步子组件；onMounted 在同步子组件和自身 DOM 挂载完成后执行，异步组件或 Suspense 内的组件树除外；父组件 onBeforeUnmount 执行时子组件尚未卸载。

## 不检查

- 页面布局、配色、字体和额外装饰。
- 本练习没有要求的其他功能、路由或依赖。
