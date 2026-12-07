# 知识点覆盖清单

本文件只列位置，不重复教程。配合 `README.md` 的代码阅读顺序使用；
每个阶段的 `src/stages/0X-*/README.md` 里还有“逐文件导读”，说明每个文件对应哪个知识点、先读什么、验收什么。

用法：先按主题找到知识点，再按路径打开文件，最后用“验收”那一列的说法自己操作一遍。
路径一律写全，方便直接搜索；同一知识点出现在多个文件时，第一个通常是最简单的那个。

## 基础与响应式

- **setup / script setup**：`src/stages/01-shell/App.vue`、所有页面和组件。
- **ref**：`src/stages/02-workbench/HomeView.vue` 的 `urlInput`、`response`、`loading`；`src/stages/02-workbench/useRequestRunner.js` 的 `elapsed`。
- **reactive**：`src/stages/02-workbench/HomeView.vue` 的 `draft`；`src/stages/04-detail/RequestDetailView.vue` 的 `draft`。
- **ref / reactive 对比**：`src/stages/02-workbench/HomeView.vue` 的注释；草稿是 reactive，响应是 ref。
- **toRef**：`src/stages/03-collections/CollectionDetailView.vue` 用 `toRef(props, 'collectionId')`；`src/stages/04-detail/RequestDetailView.vue` 用 `toRef` 取两个路由参数。
- **toRefs**：`src/stages/02-workbench/HomeView.vue` 把 `draft` 的字段拆成 ref；`src/stages/03-collections/CollectionsView.vue` 把表单对象拆成 ref。
- **computed**：`src/stages/02-workbench/HomeView.vue` 的 `resolvedUrl`；`src/stages/02-workbench/ResponsePanel.vue` 的 `body` / `status`；`src/stages/03-collections/CollectionsView.vue` 的 `filtered`；`src/stages/05-history/HistoryView.vue` 的 `filtered`。
- **computed setter**：`src/stages/06-environments/EnvironmentsView.vue` 的 `baseUrl` 计算属性。
- **watch**：`src/stages/02-workbench/HomeView.vue` 监听 replay 查询参数；`src/stages/03-collections/CollectionsView.vue` 监听搜索词并同步 query；`src/stages/04-detail/RequestDetailView.vue` 监听路由参数重新灌入草稿；`src/stages/05-history/HistoryView.vue` 双向同步方法筛选。
- **watchEffect**：`src/stages/02-workbench/HomeView.vue` 根据当前请求修改 document.title。
- **生命周期**：`src/stages/02-workbench/useRequestRunner.js` 在 `onUnmounted` 里停止请求和计时器；`src/stages/07-feedback/ToastHost.vue` 清理 mitt 订阅和定时器。
- **模板 ref / defineExpose**：`src/stages/02-workbench/AppInput.vue` 暴露 `focus()`；`src/stages/02-workbench/HomeView.vue` 用 `urlInput.value.focus()`。

## 组件

- **props**：`src/stages/02-workbench/AppPanel.vue`、`src/stages/02-workbench/KeyValueEditor.vue`、`src/stages/03-collections/RequestList.vue`、`src/stages/02-workbench/ResponsePanel.vue`。
- **props / emits**：`src/stages/02-workbench/KeyValueEditor.vue` 用 `modelValue` 接收行，`update:rows` 回传；`src/stages/03-collections/RequestList.vue` 用作用域插槽暴露 `request`。
- **v-model / $attrs**：`src/stages/02-workbench/AppInput.vue` 的 `modelValue`、`update:modelValue`，以及禁用 `inheritAttrs` 后手动绑定 `$attrs`。
- **slots**：`src/stages/02-workbench/AppPanel.vue` 的具名插槽；`src/stages/03-collections/RequestList.vue` 的作用域插槽。
- **provide / inject**：`src/stages/01-shell/App.vue` 提供 `appSettings`；`src/stages/02-workbench/ResponsePanel.vue` 注入（带默认值兜底）；`src/stages/08-settings/SettingsGeneralView.vue` 再次注入同一个 store，演示“跨层拿同一个实例”。
- **Options API 对照**：`src/stages/08-settings/OptionsApiLab.vue` 和 `src/stages/08-settings/OptionsApiChild.vue` 演示 `$refs`、`$parent`。

## 逻辑复用

- **composable**：`src/stages/02-workbench/useRequestRunner.js` 负责发送、取消、超时、耗时；`src/stages/07-feedback/useToast.js` 负责通知。
- **mitt**：`src/stages/07-feedback/emitter.js` 创建事件总线；`src/stages/07-feedback/ToastHost.vue` 订阅，`src/stages/07-feedback/useToast.js` 发布。

## 路由

- **路由对象与运行时 route 对象**：`src/stages/09-router/index.js` 开头的教学注释（最小路由对象、逐字段解释、`useRoute()` 返回什么）。
- **动态路由**：`/collections/:collectionId/requests/:requestId`。
- **嵌套路由**：`/settings` 的 general/data 子路由；外壳在 `src/stages/08-settings/SettingsView.vue`。
- **query 同步**：`src/stages/03-collections/CollectionsView.vue` 的搜索；`src/stages/05-history/HistoryView.vue` 的方法筛选。
- **编程式导航**：保存后跳转、重放历史、删除后返回。
- **懒加载**：`src/stages/09-router/index.js` 的所有页面 import。
- **全局前置守卫**：`router.beforeEach` 检查请求是否存在（`src/stages/09-router/index.js`）；标题在 `afterEach` 里设置。
- **路由独享守卫**：`/collections/:collectionId` 的 `beforeEnter`。
- **组件内守卫**：`src/stages/04-detail/RequestDetailView.vue` 的 `onBeforeRouteLeave`。
- **meta**：`src/stages/09-router/index.js` 的标题字段。
- **scrollBehavior**：`src/stages/09-router/index.js`（savedPosition / hash / 回顶部）。
- **404**：通配路由和 `src/stages/09-router/NotFoundView.vue`。

## Pinia

- **Options Store**：`src/stages/08-settings/settings.js`、`src/stages/06-environments/environments.js`。
- **Setup Store**：`src/stages/03-collections/collections.js`、`src/stages/05-history/history.js`。
- **state / getters / actions**：每个 store；对照阅读两个 Setup Store 与两个 Options Store。
- **storeToRefs**：`src/stages/03-collections/CollectionsView.vue`、`src/stages/05-history/HistoryView.vue`、`src/stages/08-settings/SettingsGeneralView.vue`、`src/stages/06-environments/EnvironmentsView.vue`。
- **$patch**：`src/stages/08-settings/SettingsDataView.vue` 的数据重置；`src/stages/08-settings/SettingsGeneralView.vue` 的恢复默认；`src/stages/08-settings/pinia.js` 的插件恢复。
- **$subscribe**：`src/stages/08-settings/pinia.js` 的持久化插件。
- **Pinia 插件**：`src/stages/08-settings/pinia.js` 创建时恢复状态，订阅时写回。
- **跨 store**：`src/stages/03-collections/collections.js` 的 `removeCollection` 调用 `history.removeForCollection`。
- **persist key**：`vue3-api-console-v1`（定义在 `src/stages/08-settings/pinia.js` 的 `STORAGE_KEY`）。

## 验收时怎么用这份清单

1. 任选一行，打开对应文件，找到注释里提到的 API。
2. 回到页面做一次操作，确认“看到的”和“代码里的”对得上。
3. 如果某个知识点找不到落点，先看该阶段 README 的“逐文件导读”，通常会写明在哪个文件、哪一段。
