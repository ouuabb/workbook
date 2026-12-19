# 验收单：vue2-entry-sfc-build

- 练习：`vue2-core/stages/10-project-practice/55-vue2-entry-sfc-build`
- 知识卡：VUE2-10.1 Vue 2 项目入口与 SFC 构建
- 验收版本：1

## 必过项

- [B1] 页面显示标题“Vue 2 项目入口与 SFC 构建”，`count` 初始为 `0`；点击“加 1”后数字递增。
- [B2] 页面加载了 `style.css` 的样式（不是无样式裸页面）；浏览器控制台没有 `runtime-only build` 或模板编译相关报错。
- [C1] 只在 `src/main.js` 的 TODO 处补全：引入 `Vue`、`./App.vue`、`./style.css`，设置 `Vue.config.productionTip = false`，使用 `new Vue({ render: (h) => h(App) }).$mount('#app')` 挂载；不使用 `createApp`，不改 `src/App.vue` 和 `index.html`。

## 理解题

- [U1] `render: (h) => h(App)` 与 `template: '<App/>'` 有什么区别？为什么本练习要用 `render`？
  - 关键点：`template` 字符串需要模板编译器把它编译成 render 函数，依赖完整版构建；`render` 函数直接返回 VNode，runtime-only 构建即可运行；项目通常用 runtime-only 打包并由单文件组件编译模板，所以入口用 `render` 挂载根组件。
- [U2] Vue 2 的 `new Vue` 入口写法与 Vue 3 的 `createApp` 有什么主要差异？
  - 关键点：Vue 2 用 `new Vue({ render }).$mount('#app')` 创建根实例，全局配置/插件挂在 `Vue` 构造器上；Vue 3 用 `createApp(App).mount('#app')` 创建应用实例，全局配置挂在应用实例上，多个应用之间相互隔离。

## 不检查

- 页面布局、配色、字体和按钮样式。
- 本练习未要求的路由、状态管理或额外组件。
