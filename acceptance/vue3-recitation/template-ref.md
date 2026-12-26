# 验收单：template-ref

- 练习：`vue3-recitation/stages/06-template-ref/13-template-ref`
- 知识卡：VUE3R-6.1 模板 ref
- 验收版本：1

## 必过项

- [B1] 脚本用 `ref(null)` 声明了 `nameInput`、`childRef`、`boxRef`，用 `ref([])` 声明了 `itemRefs`，并通过同名 `ref` 绑定到模板元素、子组件和 `v-for` 元素。
- [B2] 输入框带有“姓名”label；点击“聚焦输入框”后输入框获得焦点，日志显示“输入框已聚焦”。
- [B3] `TemplateChild.vue` 通过 `defineExpose({ reset })` 暴露方法；点击“调用子组件 reset”后子组件计数归零，父组件日志显示“子组件已重置”。
- [B4] `readItems` 从 `itemRefs.value` 读取到 3 个元素，`itemText` 包含 A、B、C。
- [B5] `showBoxNow` 和 `hideBoxNow` 在 `await nextTick()` 之前先同步读取 `boxRef.value` 写入 `beforeTickText`，再在 `await nextTick()` 后读取新值；显示后 `beforeTickText` 为 `null`、`boxText` 为“盒子已显示”，隐藏后 `beforeTickText` 为旧文本“盒子已显示”、`hiddenText` 为 `true`。
- [B6] `setFnRef` 通过函数 ref 把目标元素文本写入 `fnRefText`，点击“切换函数 ref 元素”隐藏后写入“已卸载”，再次显示恢复目标元素文本；`onUpdated` 在显示盒子后把“盒子已显示”、隐藏后把“盒子已隐藏”写入 `updatedText`。
- [B7] `onMounted` 在挂载完成后读取 `nameInput.value`，把标签名和当前值写入 `mountedText`，页面显示 `INPUT：小林`；`watch(showBox, ..., { flush: 'post' })` 在显示盒子后把“盒子已显示”、隐藏后把“盒子已隐藏”写入 `postText`。
- [C1] 只修改 `src/App.vue` 与 `src/TemplateChild.vue` 中 `TODO` 标记的代码范围（App.vue 的 TODO 1–9、TemplateChild.vue 的 TODO 1）；保留其余模板结构、入口和样式，不引入额外依赖。

## 理解题

- [U1] 元素上的模板 ref 什么时候才能拿到 DOM？修改数据后为什么有时还是旧 DOM？
  - 关键点：挂载完成后才能拿到；Vue 异步批量更新，同一 tick 内多次修改只渲染一次，数据刚改完 DOM 仍是旧值，await nextTick() 后才是新值；onMounted、onUpdated 和 flush: post 回调中 DOM 已是新值。
- [U2] script setup 子组件通过模板 ref 调用方法，为什么可能调不到？子组件要怎么做？
  - 关键点：script setup 组件默认封闭，子组件要用 defineExpose 暴露方法；未暴露时实例仍保留 $el、$props、$parent 等内建属性。
- [U3] nextTick 会等待异步请求吗？
  - 关键点：nextTick 只等待 DOM 更新，不等待异步请求。
- [U4] 函数 ref 怎么写？v-for 中的模板 ref 数组顺序有什么特点？
  - 关键点：函数 ref 写成 `:ref="setFnRef"`，元素挂载时收到 DOM 元素，卸载时收到 null；v-for 中的模板 ref 会收集成数组，顺序不一定与源数组一致。
- [U5] flush: 'post' 回调、onUpdated 与 onMounted 中能读到新 DOM 吗？它们与 nextTick 是什么关系？
  - 关键点：onMounted、onUpdated 和 flush: 'post' 的回调在 DOM 更新后执行，读取到的是新 DOM；它们与 nextTick 都发生在本次 DOM 更新完成之后，nextTick 返回 Promise，只等待 DOM 更新。

## 不检查

- 页面布局、配色、字体和额外装饰。
- 本练习没有要求的其他功能、路由或依赖。
