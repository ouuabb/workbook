# 练习阶段

每个阶段只改与该阶段相关的文件。完成后运行项目，逐条验收。

## 01 根组件与守卫

目标：理解根组件、组合式 API 入口和全局守卫。

文件：

- `src/router/index.js`
- `src/pages/WelcomePage.vue`
- `src/stores/session.js`

任务：

- [ ] 在 `router/index.js` 的 `beforeEach` 中实现：没有名字时跳到欢迎页，并保留 `redirect`。
- [ ] 已登录时访问欢迎页，改为回首页。
- [ ] 确认 `WelcomePage.vue` 保存名字后能跳到原地址。

验收：

- 清空 localStorage 后打开 `/books`，地址变成 `/welcome?redirect=/books`。
- 输入名字后回到 `/books`。
- 刷新后仍保持登录状态。

## 02 Pinia 状态

目标：区分 ref、reactive、toRef 和 toRefs。

文件：

- `src/stores/books.js`
- `src/pages/BookDetailPage.vue`

任务：

- [ ] 完成 `filteredBooks` 的筛选和排序。
- [ ] 完成 `stats` 的统计。
- [ ] 完成 `addBook`、`updateBook`、`removeBook`、`toggleStatus`。
- [ ] 在详情页用 `toRef` 监听 `props.id`。
- [ ] 页面用 `storeToRefs` 读取 store，而不是直接解构。

验收：

- 新增书目后列表出现。
- 切换状态后统计变化。
- 刷新后数据仍在。

## 03 computed、watch 与 watchEffect

目标：区分派生值和副作用。

文件：

- `src/pages/BooksPage.vue`
- `src/pages/StatsPage.vue`
- `src/stores/books.js`

任务：

- [ ] 搜索和状态筛选都使用 `computed`，不要在模板里写复杂逻辑。
- [ ] 用 `watch` 把关键词和状态同步到 URL query。
- [ ] 用 `watch` 监听 query 变化，浏览器后退时恢复筛选。
- [ ] 用 `watchEffect` 更新统计页标题。

验收：

- 刷新 `/books?q=设计&status=reading` 时条件仍在。
- 点浏览器后退，输入框和筛选跟着恢复。
- 切到统计页，标签标题变化。

## 04 生命周期与模板 ref

目标：在正确时机读写 DOM。

文件：

- `src/components/ClockBadge.vue`
- `src/pages/WelcomePage.vue`
- `src/pages/BooksPage.vue`
- `src/components/BaseInput.vue`

任务：

- [ ] 在欢迎页挂载后聚焦输入框。
- [ ] 书单页的“聚焦搜索”按钮调用子组件暴露的方法。
- [ ] 时钟组件在卸载时清理定时器。
- [ ] 解释为什么不能在 `setup` 顶层直接操作 DOM。

验收：

- 打开欢迎页，输入框自动获得焦点。
- 点“聚焦搜索”，光标进入搜索框。
- 反复切换页面，控制台没有定时器相关警告。

## 05 组件通信

目标：props、emits 和插槽。

文件：

- `src/components/BookCard.vue`
- `src/components/AppPanel.vue`
- `src/pages/BooksPage.vue`

任务：

- [ ] 子组件只通过 props 接收 book。
- [ ] 子组件通过 emits 发出 `edit/remove/toggle`，不直接改数组。
- [ ] 给 `BookCard` 补 `meta` 作用域插槽。
- [ ] 给 `AppPanel` 补 `header`、`footer` 具名插槽。

验收：

- 删除、切换、进入详情都由父页面处理。
- 插槽内容能显示，且作用域中的 `book` 可用。

## 06 v-model、$attrs 与实例 ref

目标：写一个可复用输入框。

文件：

- `src/components/BaseInput.vue`
- `src/components/ToastHost.vue`
- `src/utils/emitter.js`

任务：

- [ ] 用 `modelValue` 和 `update:modelValue` 实现 v-model。
- [ ] 用 `inheritAttrs: false` 和 `useAttrs` 把外部属性透传给 input。
- [ ] 用 `defineExpose` 暴露 `focus()`。
- [ ] 用 mitt 发送和接收 toast，组件卸载时取消订阅。

验收：

- 父页面的 v-model 能同步输入。
- `placeholder`、`aria-label` 能落到 input 上。
- toast 出现后自动消失。

## 07 详情页与路由参数

目标：把动态路由、表单和离开守卫串起来。

文件：

- `src/pages/BookDetailPage.vue`
- `src/components/ParentProbe.vue`

任务：

- [ ] 用动态参数 `id` 找到 book。
- [ ] 用 `reactive` 保存表单草稿。
- [ ] 修改后标记 dirty。
- [ ] 用 `onBeforeRouteLeave` 阻止未保存离开。
- [ ] 用 `defineExpose` 暴露标题，让 `ParentProbe` 读取。

验收：

- 直接打开 `/books/b-1` 能显示。
- 修改后返回会弹确认。
- 保存后 dirty 清除。

## 08 路由进阶

目标：嵌套路由、懒加载、meta、滚动和 404。

文件：

- `src/router/index.js`
- `src/pages/SettingsPage.vue`

任务：

- [ ] 确认所有页面使用 `import()` 懒加载。
- [ ] 给 `/settings` 加嵌套子路由。
- [ ] 给每个页面加 `meta.title`，在 `afterEach` 更新标题。
- [ ] 404 路由使用 `/:pathMatch(.*)*`。
- [ ] 实现 `scrollBehavior`：浏览器返回恢复位置，其余回顶部。

验收：

- `/settings/profile` 和 `/settings/appearance` 都能显示。
- 随便访问不存在的地址会显示 404。
- 浏览器后退时页面位置合理。

## 09 Pinia 插件与组合

目标：持久化和跨 store 读取。

文件：

- `src/stores/index.js`
- `src/stores/books.js`
- `src/stores/session.js`

任务：

- [ ] 在插件中读取 localStorage，并用 `$patch` 恢复。
- [ ] 用 `$subscribe` 写回状态。
- [ ] 让 `books` 在新增时读取 session 的名字。
- [ ] 用 `storeToRefs` 解构页面需要的数据。

验收：

- 刷新后数据仍在。
- 清空 localStorage 后回到初始状态。
- 新增书目的 owner 是当前读者。

## 10 集成与验收

目标：把前面的功能串起来。

任务：

- [ ] 首页统计和最近书目正确。
- [ ] 书单搜索、筛选、新增、删除、切换正常。
- [ ] 详情保存后列表同步。
- [ ] 设置页的显示密度能改变页面。
- [ ] 所有页面在 760px 和手机宽度下可读。

最终验收：

- 从欢迎页开始，完成“新增 → 筛选 → 详情 → 修改 → 统计 → 刷新”整条链路。
- 不引入后端，不引入 UI 库。
