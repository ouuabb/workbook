# 知识点覆盖清单

本文件只列位置，不重复教程。配合 `README.md` 的代码阅读顺序使用。

## 基础与响应式

- **setup / script setup**：`src/stages/01-shell/App.vue`、所有页面和组件。
- **ref**：`src/stages/02-workbench/HomeView.vue` 的 `urlInput`、`response`、`loading`；`src/stages/02-workbench/useRequestRunner.js` 的 `elapsed`。
- **reactive**：`src/stages/02-workbench/HomeView.vue` 的 `draft`；`src/stages/04-detail/RequestDetailView.vue` 的 `draft`。
- **ref / reactive 对比**：`HomeView.vue` 的注释；草稿是 reactive，响应是 ref。
- **toRef**：`CollectionDetailView.vue` 用 `toRef(props, 'collectionId')`；`RequestDetailView.vue` 用 `toRef` 取两个路由参数。
- **toRefs**：`HomeView.vue` 把 `draft` 的字段拆成 ref。
- **computed**：`HomeView.vue` 的 `actualUrl` / `responseText`；`CollectionsView.vue` 的 `filtered`。
- **computed setter**：`EnvironmentsView.vue` 的 `baseUrl` 计算属性。
- **watch**：`HomeView.vue` 监听 replay 查询参数；`CollectionsView.vue` 监听搜索词并同步 query。
- **watchEffect**：`HomeView.vue` 根据当前请求修改 document.title。
- **生命周期**：`useRequestRunner.js` 在 `onUnmounted` 里停止请求和计时器；`ToastHost.vue` 清理 mitt 订阅。
- **模板 ref / defineExpose**：`AppInput.vue` 暴露 `focus()`；`HomeView.vue` 用 `urlInput.value.focus()`。

## 组件

- **props**：`AppPanel.vue`、`KeyValueEditor.vue`、`RequestList.vue`、`ResponsePanel.vue`。
- **props / emits**：`KeyValueEditor.vue` 用 `modelValue` 接收行，`update:rows` 回传；`RequestList.vue` 用作用域插槽暴露 `request`。
- **v-model / $attrs**：`AppInput.vue` 的 `modelValue`、`update:modelValue`，以及禁用 `inheritAttrs` 后手动绑定 `$attrs`。
- **slots**：`AppPanel.vue` 的具名插槽；`RequestList.vue` 的作用域插槽。
- **provide / inject**：`App.vue` 提供 `appSettings`；`ResponsePanel.vue` 注入。
- **Options API 对照**：`OptionsApiLab.vue` 和 `OptionsApiChild.vue` 演示 `$refs`、`$parent`。

## 逻辑复用

- **composable**：`useRequestRunner.js` 负责发送、取消、超时、耗时；`useToast.js` 负责通知。
- **mitt**：`utils/emitter.js` 创建事件总线；`ToastHost.vue` 订阅，`useToast.js` 发布。

## 路由

- **动态路由**：`/collections/:collectionId/requests/:requestId`。
- **嵌套路由**：`/settings` 的 general/data 子路由。
- **query 同步**：`CollectionsView.vue` 的搜索；`HistoryView.vue` 的方法筛选。
- **编程式导航**：保存后跳转、重放历史、删除后返回。
- **懒加载**：`src/stages/09-router/index.js` 的所有页面 import。
- **全局前置守卫**：`router.beforeEach` 检查请求是否存在并设置标题。
- **路由独享守卫**：`/collections/:collectionId` 的 `beforeEnter`。
- **组件内守卫**：`RequestDetailView.vue` 的 `onBeforeRouteLeave`。
- **meta**：`src/stages/09-router/index.js` 的标题字段。
- **scrollBehavior**：`src/stages/09-router/index.js`。
- **404**：通配路由和 `NotFoundView.vue`。

## Pinia

- **Options Store**：`src/stages/08-settings/settings.js`、`src/stages/06-environments/environments.js`。
- **Setup Store**：`src/stages/03-collections/collections.js`、`src/stages/05-history/history.js`。
- **state / getters / actions**：每个 store。
- **storeToRefs**：`src/stages/03-collections/CollectionsView.vue`、`src/stages/05-history/HistoryView.vue`、`src/stages/08-settings/SettingsGeneralView.vue`、`src/stages/06-environments/EnvironmentsView.vue`。
- **$patch**：设置页恢复默认；数据页重置。
- **$subscribe**：`src/stages/08-settings/pinia.js` 的持久化插件。
- **Pinia 插件**：`src/stages/08-settings/pinia.js` 创建时恢复状态，订阅时写回。
- **跨 store**：`collections.removeCollection` 调用 `history.removeForCollection`。
- **persist key**：`vue3-api-console-v1`。
