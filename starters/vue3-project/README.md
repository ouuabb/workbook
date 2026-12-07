# Vue 3 API 调试台（参考版）

这是一个用于练习 Vue 3 核心知识点的综合项目。场景是一个极简的 API 调试台：编辑请求、发送请求、保存到集合、查看历史、切换环境。

它不是产品级接口工具。默认只提供一个演示集合，数据保存在浏览器 `localStorage` 中，没有后端、登录和团队协作。

## 运行

```bash
npm install
npm run dev
```

打开 http://127.0.0.1:5175/ 。

建议第一次运行时选择默认的 JSONPlaceholder 环境，直接发送自带的 `GET /posts/1`。

## 页面

| 路径 | 内容 |
| --- | --- |
| `/` | 工作台：请求编辑、发送、响应 |
| `/collections` | 集合列表 |
| `/collections/:id` | 集合详情 |
| `/collections/:id/requests/:requestId` | 请求编辑 |
| `/history` | 请求历史 |
| `/environments` | 环境变量 |
| `/settings/general` | 显示与超时设置 |
| `/settings/data` | 本地数据重置 |
| 其他 | 404 |

## 知识点地图

| 知识点 | 位置 |
| --- | --- |
| setup / `<script setup>` | 所有页面和组件 |
| ref | `HomeView.vue` 的 URL 输入、计时器、响应；`useRequestRunner.js` |
| reactive | `HomeView.vue` 的请求草稿；`RequestDetailView.vue` 的编辑草稿 |
| ref 与 reactive 对比 | `HomeView.vue`、`RequestDetailView.vue` 注释 |
| toRef / toRefs | `HomeView.vue` 的 `toRefs(draft)`；`CollectionDetailView.vue` 的 `toRef(props, 'collectionId')` |
| computed | `HomeView.vue` 的 actualUrl/responseText；`CollectionsView.vue` 的 filtered |
| watch | `HomeView.vue` 的 replay；`CollectionsView.vue` 的 query 同步 |
| watchEffect | `HomeView.vue` 的页面标题 |
| 生命周期 | `useRequestRunner.js` 的 `onUnmounted`；`ToastHost.vue` 的订阅清理 |
| 模板 ref / 组件 ref | `AppInput.vue` 的 `defineExpose`；`HomeView.vue` 的 `urlInput` |
| props | `AppPanel.vue`、`KeyValueEditor.vue`、`RequestList.vue`、`ResponsePanel.vue` |
| composable | `useRequestRunner.js`、`useToast.js` |
| props / emits | `KeyValueEditor.vue`、`RequestList.vue` |
| mitt | `utils/emitter.js`、`useToast.js`、`ToastHost.vue` |
| v-model / $attrs | `AppInput.vue` |
| $refs / $parent | `OptionsApiLab.vue`、`OptionsApiChild.vue` |
| provide / inject | `App.vue` 提供 `appSettings`，`ResponsePanel.vue` 注入 |
| 插槽 | `AppPanel.vue` 的 header/actions/footer；`RequestList.vue` 的作用域插槽 |
| Router 动态参数 | `/collections/:collectionId/requests/:requestId` |
| Router 嵌套路由 | `/settings` 下的 general/data |
| Router query | 集合搜索、历史方法筛选 |
| 编程式导航 | 保存请求、历史重放、删除后跳转 |
| 路由懒加载 | `src/stages/09-router/index.js` 的动态 import |
| 全局守卫 | 校验请求是否存在、设置页面标题 |
| 路由独享守卫 | 集合详情前的 `beforeEnter` |
| 组件内守卫 | `RequestDetailView.vue` 的 `onBeforeRouteLeave` |
| meta / scrollBehavior / 404 | `src/stages/09-router/index.js` |
| Pinia Options Store | `settings`、`environments` |
| Pinia Setup Store | `collections`、`history` |
| getters / actions | 各 store |
| storeToRefs | 各页面 |
| $patch | 设置页恢复默认、重置数据 |
| $subscribe | `src/stages/08-settings/pinia.js` 的持久化插件 |
| Pinia 插件 | `src/stages/08-settings/pinia.js` |
| 跨 store | 删除集合时清理历史 |
| localStorage | `src/stages/08-settings/pinia.js` |

## 代码阅读顺序

1. `src/stages/01-shell/`：入口、应用外壳、全局样式。
2. `src/stages/02-workbench/`：请求草稿、发送、响应。
3. `src/stages/03-collections/` 和 `04-detail/`：集合、请求详情。
4. `src/stages/05-history/` 和 `06-environments/`：历史、环境变量。
5. `src/stages/07-feedback/` 和 `08-settings/`：通知、设置、持久化。
6. `src/stages/09-router/index.js`：页面和守卫。
7. 每个阶段先读同目录的 `README.md`。

## 知识点解释

### 请求草稿为什么用 reactive

`draft` 是一组会一起变化的字段，用 `reactive` 少写 `.value`。但整体替换会断开视图，所以修改用 `Object.assign`，不要写 `draft = reactive(...)`。

### 为什么还要 ref

响应、加载状态、计时器、输入框引用都是单个值，用 `ref` 更直接。`ref` 在模板里自动解包，在脚本里要写 `.value`。

### `toRefs` 在这里做什么

`toRefs(draft)` 把 `method`、`url` 等字段变成独立 ref。这样组件和逻辑可以只关心某个字段，而不用把整个大对象传下去。

### watch 和 watchEffect 的分工

`watch` 监听明确的来源，适合“重放参数变化后重新载入”这种有明确触发条件的逻辑。`watchEffect` 自动收集依赖，适合“页面标题跟着当前请求变化”这种副作用。

### 为什么用 Pinia 插件持久化

持久化不是每个 store 自己写一遍 `localStorage`，而是注册一个 Pinia 插件，在 store 创建时恢复数据，在 `$subscribe` 里统一写回。

### 路由守卫分别在哪

- 全局 `beforeEach`：检查请求 id 是否存在，设置标题。
- 路由独享 `beforeEnter`：进入集合详情前检查集合。
- 组件内 `onBeforeRouteLeave`：编辑页有未保存修改时确认离开。

### `$refs` / `$parent` 为什么只有一小块

这两个是 Options API 的旧写法。项目主线用组合式 API，但设置页保留一个最小对照，方便理解它们和模板 ref、provide/inject 的差别。不要把 `$parent` 用到业务主流程里。

## 练习建议

1. 先跑通默认请求。
2. 新建一个集合，保存请求，再从集合详情进入编辑。
3. 修改 URL 里的 `{{baseUrl}}`，去环境页换地址。
4. 制造一次超时或断网，观察错误和取消。
5. 看 `docs/coverage.md`，对照每个知识点找到代码。
