# 分阶段 TODO

每个阶段都按“目标 → 要改的文件 → 步骤 → 验收”写。不要跳阶段；每完成一个阶段，先跑一次 `npm run build`。

## 01 能跑起来

**目标**：理解项目结构，确认空壳可以运行。

**文件**：`README.md`、`src/stages/09-router/index.js`

**步骤**

1. 读 `src/main.js` 和 `src/stages/01-shell/App.vue`，说出 pinia、router、App 的启动顺序。
2. 打开 `/`、`/collections`、`/history`、`/settings/general`、一个不存在的地址。
3. 观察 404 和设置页的嵌套路由。

**验收**

- 根路径能看到“请求工作台”的练习版空页。
- 设置页能切换“通用 / 数据”。
- 不存在的地址显示 404。

## 02 请求工作台

**目标**：完成“编辑请求 → 发送 → 看响应”的主流程。

**文件**：`src/stages/02-workbench/HomeView.vue`

**步骤**

1. 建 `draft`：method、url、params、headers、body。
2. 用 `toRefs(draft)` 或直接访问字段，把 method、URL、body 接到页面。
3. 用 `useRequestRunner` 发送；显示 loading、错误、状态码、耗时和 JSON。
4. 用 `computed` 得到替换 `{{baseUrl}}` 后的实际 URL。
5. 用 `watch` 读取 `route.query.replay`，从历史载入请求。
6. 用 `watchEffect` 修改 `document.title`。
7. 发送成功后调用 `history.record()`。
8. 保存到集合：新建请求，跳到请求详情。

**验收**

- 默认 GET 请求能返回数据（需要网络；失败时显示错误）。
- 停止按钮能取消。
- 刷新页面后默认请求还在。
- 历史页出现一条记录。

## 03 集合与请求

**目标**：集合 CRUD、请求列表、详情跳转。

**文件**：`CollectionsView.vue`、`CollectionDetailView.vue`

**步骤**

1. 集合页用 `storeToRefs` 取 `collections`。
2. 搜索词写进 `route.query.q`；`watch` 双向同步。
3. 用 `computed` 过滤，展示空状态。
4. 新建集合；删除前 `confirm`。
5. 集合详情用 `toRef(props, 'collectionId')` 取 id。
6. 新建请求后跳 `/collections/:collectionId/requests/:requestId`。
7. 用 `RequestList` 的作用域插槽放“编辑/删除”。

**验收**

- 刷新后搜索词还在。
- 新建的集合能看到，能删。
- 集合详情能看到请求并能跳到编辑页。

## 04 编辑与离开守卫

**目标**：编辑草稿、保存、删除、未保存离开确认。

**文件**：`RequestDetailView.vue`

**步骤**

1. `toRef` 取两个路由参数。
2. 用 `reactive` 建草稿；`watch` 参数变化时重新载入。
3. 在输入事件里标记 `dirty`。
4. 保存调用 `updateRequest`，删除调用 `removeRequest`。
5. 用 `onBeforeRouteLeave` 在 dirty 时 confirm。

**验收**

- 修改后再返回会弹确认；不改不弹。
- 保存后刷新还是新值。
- 删除后回集合详情。

## 05 历史与 query

**目标**：筛选条件与 URL 同步，重放请求。

**文件**：`HistoryView.vue`

**步骤**

1. `storeToRefs(history)` 取 entries。
2. 方法筛选写进 `route.query.method`。
3. `watch` query 和本地筛选值，双向同步。
4. 重放跳到 `/?replay=:id`。
5. 清空前 confirm。

**验收**

- 刷新后方法筛选还保留。
- 点重放后首页出现对应请求。
- 清空后列表为空。

## 06 环境变量

**目标**：可选环境、可写 computed、`{{baseUrl}}` 替换。

**文件**：`EnvironmentsView.vue`

**步骤**

1. `storeToRefs` 取 items 和 activeId。
2. 用 `computed` 找当前环境。
3. 用可写 computed 把 baseUrl 输入接到 `setVariable`。
4. 添加环境后自动切换。

**验收**

- 切换环境后请求实际 URL 变化。
- 刷新后当前环境还在。
- 请求 URL 里能看到 `{{baseUrl}}` 被替换。

## 07 组件契约

**目标**：v-model、$attrs、props/emits、插槽。

**文件**：`src/stages/02-workbench/AppInput.vue`、`KeyValueEditor.vue`、`RequestList.vue`、`ResponsePanel.vue`

**步骤**

1. 读 `AppInput`：`modelValue`、`update:modelValue`、`inheritAttrs:false`、`$attrs`、`defineExpose`。
2. 读 `KeyValueEditor`：props.rows 不可直接改，必须 emit 新数组。
3. 读 `RequestList`：作用域插槽如何把 request 交给父级。
4. 读 `ResponsePanel`：AppPanel 的具名插槽和 inject。

**验收**

- 在父组件用 `ref` 调 `AppInput.focus()`。
- 修改一行参数不会直接改 props。
- 列表插槽能拿到当前请求。

## 08 通知与 mitt

**目标**：跨组件通知，卸载时清理。

**文件**：`src/stages/07-feedback/ToastHost.vue`、`composables/useToast.js`

**步骤**

1. 读 `utils/emitter.js` 的事件总线。
2. `ToastHost` 用 `emitter.on('toast', ...)` 订阅。
3. 定时移除通知；卸载时清理所有 timer 和监听。
4. 用 `useToast().show()` 在保存、删除、错误时发通知。

**验收**

- 保存后右下角出现通知，2.6 秒后消失。
- 连续点击不会留下无法清除的 timer。

## 09 Pinia 持久化与插件

**目标**：用 Pinia 插件统一恢复和持久化。

**文件**：`src/stages/08-settings/pinia.js`

**步骤**

1. 读存储键 `vue3-api-console-v1`。
2. 在 `pinia.use` 里按 `store.$id` 恢复快照。
3. 用 `$subscribe` 把状态写回；注意 `detached: true`。
4. 设置页用 `$patch` 恢复默认。
5. 数据页重置集合、历史、设置。

**验收**

- 刷新后集合、历史、超时设置都还在。
- 修改设置后 localStorage 里有 `settings` 快照。
- 重置后恢复默认集合。

## 10 路由守卫与集成

**目标**：全局/路由独享/组件内三类守卫，以及最终联调。

**文件**：`src/stages/09-router/index.js`、`RequestDetailView.vue`、全部页面

**步骤**

1. 全局 `beforeEach`：请求 id 不存在时回集合；设置 `document.title`。
2. 路由独享 `beforeEnter`：集合不存在时回集合列表。
3. 组件内 `onBeforeRouteLeave`：未保存确认。
4. `scrollBehavior` 回到顶部或恢复位置。
5. 从首页到集合、详情、历史、环境、设置完整走一遍。

**验收**

- 手改一个不存在的请求 id，会回到集合或 404。
- 页面标题随路由变化。
- 后退时滚动位置合理。
- `npm run build` 通过。
