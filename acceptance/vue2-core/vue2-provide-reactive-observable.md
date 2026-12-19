# 验收单：vue2-provide-reactive-observable

- 练习：`vue2-core/stages/07-provide-inject/43-vue2-provide-reactive-observable`
- 知识卡：VUE2-7.2 让 provide 的值保持响应式
- 验收版本：1

## 必过项

- [B1] 初始时页面“App 当前主题”和孙组件 `GrandchildCard` 的“当前主题”都显示 `light`。
- [B2] 点击孙组件中的切换按钮后，App 的“当前主题”和孙组件的文字同时变为 `dark`；再次点击同时变回 `light`。
- [B3] 点击 App 中的“App 切换主题”按钮，孙组件的主题文字也同步变化。
- [C1] 只在 `src/GrandchildCard.vue` 中声明 `inject: ['themeStore', 'setTheme']`、添加 `computed.themeText` 返回当前主题，并添加调用 `setTheme(...)` 的切换按钮；通过修改 `themeStore.theme` 属性改状态，不能给注入的 `themeStore`/`setTheme` 重新赋值，不改 `App.vue` 和 `ChildSection.vue`。

## 理解题

- [U1] 为什么普通对象作为 `provide` 的值时主题联动不生效，而 `Vue.observable({ theme: 'light' })` 创建的对象可以？
  - 关键点：`provide` 本身不会把提供的值变成响应式；`Vue.observable` 会给对象的属性安装响应式 getter/setter，模板/computed 读取 `themeStore.theme` 时收集依赖，修改属性时触发依赖更新。
- [U2] 为什么切换主题要写 `themeStore.theme = ...`，而不能写 `themeStore = ...` 重新赋值？
  - 关键点：`inject` 得到的 `themeStore` 只是一个注入引用，对本地变量重新赋值不会回传给提供者，也不会被其他组件看到；应修改共享对象的属性，所有读取该属性的组件都会响应。

## 不检查

- 页面布局、配色、字体和按钮样式。
- 本练习未要求的持久化、多主题配置或其他组件。
