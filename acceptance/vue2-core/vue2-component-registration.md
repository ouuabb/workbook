# 验收单：vue2-component-registration

- 练习：`vue2-core/stages/04-components/31-vue2-component-registration`
- 知识卡：VUE2-4.10 组件注册：全局组件与局部组件
- 验收版本：1

## 必过项

- [B1] 页面显示 MyLayout 的标题“局部注册的布局”和说明文案，并在布局内渲染出两个按钮“全局按钮 A”“全局按钮 B”，没有未注册组件的空白或警告。
- [B2] 点击任一个按钮，“收到 action 次数”从 0 开始递增，两个按钮都能触发计数。
- [C1] 只在 `src/main.js` 中导入 `MyButton.vue` 并用 `Vue.component('AppButton', MyButton)` 完成全局注册；不改 `App.vue`、`MyLayout.vue`、`MyButton.vue` 及其他文件。

## 理解题

- [U1] `App.vue` 的 `components` 里只声明了 `MyLayout`，为什么模板里直接写 `<AppButton>` 仍然可用？
  - 关键点：全局注册通过 `Vue.component` 注册到全局，所有组件模板都能解析；`AppButton` 不需要在 `App.vue` 的 `components` 中重复声明；局部注册只影响声明它的组件。
- [U2] 如果 `MyLayout.vue` 自己注册了一个只给它内部使用的小组件，`App.vue` 模板里能直接使用那个小组件吗？
  - 关键点：不能；局部注册的作用域仅限声明它的组件模板；父组件模板解析组件时看不到子组件的局部注册表；父组件要使用必须自己注册或全局注册。

## 不检查

- 页面布局、配色、字体、按钮样式和额外装饰。
- `main.js` 注释的措辞，以及本练习未要求的路由、状态管理或额外组件。
