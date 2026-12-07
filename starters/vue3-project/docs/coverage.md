# 知识点覆盖清单

这份清单对应练习册的 18 篇 Vue 3 笔记，以及 Router、Pinia 的核心内容。每一条都能在项目里找到实际代码，而不是只写在注释里。

## Vue 3 核心

- setup：`src/App.vue` 的顶层变量直接在模板使用。
- script setup：所有单文件组件都使用 `<script setup>`。
- ref：`src/stores/books.js` 的 `books`、`filter`、`keyword`。
- reactive：`src/pages/BookDetailPage.vue` 的表单草稿。
- ref 与 reactive 对比：store 整体替换数组；表单只改字段。
- toRef：详情页把 `props.id` 变成可监听的 ref。
- toRefs：页面通过 `storeToRefs` 解构 store。
- computed：筛选结果、统计、问候语和标题。
- watch：书单页同步 URL query。
- watchEffect：统计页更新 `document.title`。
- 生命周期：`ClockBadge.vue`、`ToastHost.vue`。
- 模板 ref：欢迎页输入框、书单搜索框。
- 组件实例 ref：`BaseInput.vue` 通过 `defineExpose` 暴露 `focus()`。
- props：`BookCard.vue`、`AppPanel.vue`。
- composables：`useToast.js`。
- props 与 emits：`BookCard.vue` 发出 `edit/remove/toggle`。
- mitt：`utils/emitter.js` 和 `ToastHost.vue`。
- v-model：`BaseInput.vue` 的 `modelValue` 与 `update:modelValue`。
- $attrs：`BaseInput.vue` 把未声明属性透传给 input。
- $refs：父页面通过模板 ref 调用子组件方法。
- $parent：`ParentProbe.vue` 演示读取父组件暴露值。
- provide/inject：`App.vue` 提供 `appName`。
- 具名插槽：`AppPanel.vue` 的 `header`、`footer`。
- 作用域插槽：`BookCard.vue` 的 `meta`、`actions` 插槽。

## Vue Router

- 路由表与命名路由：`src/router/index.js`。
- 动态参数：`/books/:id`，通过 `props: true` 传入。
- 嵌套路由：`/settings` 下的 `profile`、`appearance`。
- 编程式导航：保存、删除、欢迎页跳转。
- 懒加载：所有页面使用 `import()`。
- 全局前置守卫：没有名字时跳欢迎页。
- 组件内守卫：详情页未保存时阻止离开。
- 路由元信息：`meta.title`。
- 滚动行为：`scrollBehavior`。
- 404：`/:pathMatch(.*)*`。

## Pinia

- Options Store：`session.js`。
- Setup Store：`books.js`、`ui.js`。
- state：读者、书单、界面偏好。
- getter：`hasName`、`stats`、`filteredBooks`。
- action：新增、更新、删除、切换状态、保存名字。
- storeToRefs：首页、书单、统计。
- $patch：持久化插件恢复状态。
- $subscribe：持久化插件监听变化。
- 插件：`stores/index.js`。
- 组合 store：`books.js` 读取 `session.js` 的读者名。

## 刻意不做

- TypeScript：本次只练 JavaScript 和 Vue 核心。
- 登录、后端、权限：路由守卫只用本地名字演示。
- 组件库、动画、主题系统：样式只保留可读性。
