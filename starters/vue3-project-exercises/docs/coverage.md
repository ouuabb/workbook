# 练习版知识点对照

这份清单用于检查自己是否把参考版里的知识点真正写进了练习版。

## Vue 3 核心

- setup：`src/App.vue`、页面组件。
- script setup：所有单文件组件。
- ref、reactive：`src/stores/books.js`、`BookDetailPage.vue`。
- toRef、toRefs：详情页、书单页、统计页。
- computed、watch、watchEffect：筛选、统计、URL 同步。
- 生命周期：`ClockBadge.vue`、`ToastHost.vue`。
- 模板 ref、实例 ref：欢迎页、书单页、`BaseInput.vue`。
- props、emits、具名插槽、作用域插槽：`BookCard.vue`、`AppPanel.vue`。
- composables：`useToast.js`。
- mitt：`utils/emitter.js`、`ToastHost.vue`。
- v-model、$attrs：`BaseInput.vue`。
- $refs、$parent、provide/inject：`BooksPage.vue`、`ParentProbe.vue`、`App.vue`、`ProfilePane.vue`。

## Vue Router

- 动态参数：`/books/:id`。
- 嵌套路由：`/settings/profile`、`/settings/appearance`。
- 编程式导航：欢迎页、详情页、删除。
- 懒加载、守卫、meta、滚动、404：`src/router/index.js`。

## Pinia

- Options Store：`session.js`。
- Setup Store：`books.js`、`ui.js`。
- storeToRefs：首页、书单、统计。
- 插件、$patch、$subscribe：`stores/index.js`。
- 组合 store：`books.js` 读取 `session.js`。

## 完成标准

每一项都要能在自己的代码里指出对应位置，而不是只在参考版里看到。
