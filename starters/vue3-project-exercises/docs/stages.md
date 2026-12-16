# 练习版十阶段任务书

本文件是 `vue3-project-exercises` 的唯一进度清单：源码里的每个 `@todo VUE3-x.y.z` 都能在这里找到**同编号**的条目，
每个阶段的验收命令都能独立跑。做完一个阶段再进下一个，不要跳步。

## 使用方式

这是代码练习。每个阶段都在练习项目的 `src/` 里改代码；文档和知识卡片负责解释知识点。

### 先认识几个词

- **阶段**：`docs/stages.md` 里的一个小节，例如「阶段 1 · 骨架与路由」，表示练习顺序。
- **涉及文件**：阶段小节里的文件清单，路径相对练习项目根目录。标成「TODO 站点」的文件需要改代码；标成「只读」的文件只需要阅读。
- **知识卡片（简称卡）**：zx 知识库里的一篇知识点文章，标题以 `VUE3-` 开头。
- **TODO**：练习项目代码里的注释占位，标出要补的代码。

### 开始前

1. 用编辑器打开练习项目 `vue3-project-exercises`。
2. 在项目根目录安装依赖并启动：

   ```bash
   npm install
   npm run dev -- --port 5176
   ```

3. 浏览器打开 <http://localhost:5176/>。保存代码后页面会自动刷新。

### 每一阶段

1. 打开 `docs/stages.md`，找到当前阶段小节，读「目标」「输入 / 输出」。
2. 先按本阶段末尾的「对应卡片」阅读知识卡片。打开 zx 知识库，按编号找到这些卡片，逐张读完。
   - `@todo VUE3-10.2.3`：本阶段要动手实现的知识点。先读这张卡，再写对应的 TODO 代码。
   - `@card VUE3-1.2.1、VUE3-1.2.2`：只读背景卡。本阶段先阅读。
   - 每阶段以本行列出的卡片为准。
   
   阶段 1 的末尾是：
   
   ```text
   @todo VUE3-10.2.3
   @card VUE3-1.2.1、VUE3-1.2.2、VUE3-1.2.3、VUE3-10.2.1
   ```
   
   阶段 1 只动手实现 `VUE3-10.2.3`；其余 4 张卡只阅读。
3. 找到本阶段的「涉及文件」清单。路径都相对练习项目根目录。
   - 标成「TODO 站点」的文件：打开并修改代码。
   - 标成「只读」的文件：只需阅读。
   
   在要修改的文件里搜索 `TODO [阶段 N`。
4. 按 TODO 注释补全代码。保持函数名、参数和导出不变。
   
   例如阶段 1 的「涉及文件」里列出 `src/router/index.js`。文件里有一段 TODO 注释，你要把占位实现补成真实的路由守卫逻辑。
5. 保存代码，回到浏览器操作页面。卡住时打开参考版 `starters/vue3-project` 对照，检查自己的实现。
6. 运行「本阶段验收命令」，逐条完成「验收清单」。全部勾完后再进入下一阶段。

## 通用验收命令

```bash
npm run build                         # 必须成功（dist/ 生成）
npm run check:coverage                # 必须 exit 0（79 张卡全出现、todo 45–55、todo 都在本文档）
npm run dev -- --port 5176 --strictPort
curl -s -o /dev/null -w "%{http_code}\n" http://127.0.0.1:5176/   # 200
```

> 页面路由是 history 模式（`createWebHistory(import.meta.env.BASE_URL)`），不是 hash 模式；
> 开发服务器对 `/history` 这类路径会回退到 `index.html`，curl 拿到的 200 说明「SPA 入口可达」。
> 真正的页面渲染结果要到浏览器里看；生产部署时服务器也要把未知路径 fallback 到 `index.html`。

---

## Router / Pinia 专项卡与主阶段的配合

79 张 Vue3 核心卡（`content/cards/cards/`）覆盖项目主线的通用知识；Vue Router 4 与 Pinia 的 API 细节拆在 `content/cards/router-pinia/`（编号 `VUE3-11.x` / `VUE3-12.x`），它们**不改变**本文件的 51 个 TODO 与 79 卡覆盖基线，但练习者不能漏学。建议按下表与主阶段配合阅读，并在专项文档 `docs/router-pinia-stages.md` 完成 R1–R4 / P1–P4 的验收：

| 主阶段 | 同时阅读的 Router/Pinia 专项卡 | 说明 |
| --- | --- | --- |
| 阶段 1 · 骨架与路由 | `VUE3-11.1.1`、`VUE3-11.1.2`、`VUE3-11.2.1`、`VUE3-11.2.2`、`VUE3-11.4.1`、`VUE3-11.4.2`、`VUE3-11.4.3`、`VUE3-11.5.1` | 路由表、懒加载、`to`/`from`/`next`、三层守卫与 404 是阶段 1 的直接依据 |
| 阶段 2 · 状态与持久化 | `VUE3-12.1.1`、`VUE3-12.1.2`、`VUE3-12.2.1`、`VUE3-12.2.2`、`VUE3-12.3.1`、`VUE3-12.3.2`、`VUE3-12.5.1`、`VUE3-12.5.2`、`VUE3-12.5.3`、`VUE3-12.6.1`、`VUE3-12.6.2`、`VUE3-12.6.3` | store 初始化、`$patch`/`$reset`、`$subscribe({ detached: true })`、持久化插件 |
| 阶段 3 · 集合 CRUD | `VUE3-12.4.1`、`VUE3-12.4.2`、`VUE3-12.4.3`、`VUE3-11.3.1`、`VUE3-11.3.2` | `storeToRefs`、getters/actions、命名路由跳转、`router.replace` |
| 阶段 4 · 请求编辑与表单 | `VUE3-11.6.1`、`VUE3-11.6.2`、`VUE3-11.4.3`、`VUE3-11.2.3` | 路由复用、`useRoute` 字段、`onBeforeRouteUpdate`、命名视图 |
| 阶段 5 · 发送与响应 | `VUE3-12.6.3`、`VUE3-11.5.2` | 跨 store 读取设置、与路由配合的页面级状态 |
| 阶段 6 · 历史与重放 | `VUE3-11.6.3`、`VUE3-12.5.3` | 导航失败/回退、`$patch` 与快照恢复 |
| 阶段 7 · 环境变量 | `VUE3-11.3.2`、`VUE3-11.5.2`、`VUE3-12.6.2` | `RouterLink`、meta/权限、插件只作用于当前 pinia |
| 阶段 8 · 组件通信 | `VUE3-11.2.3`、`VUE3-12.6.3` | `RouterView` 插槽/命名视图、跨 store |
| 阶段 9 · 生命周期与清理 | `VUE3-11.4.3`、`VUE3-12.5.2` | 组合式守卫/订阅在卸载时的清理 |
| 阶段 10 · 设置与数据 | `VUE3-11.5.3`、`VUE3-12.5.2`、`VUE3-12.6.2` | 滚动行为、订阅边界、持久化与数据导入导出 |

> 专项卡不单独占 79 卡覆盖基线，但每个阶段用到的专项卡必须写进该阶段源码的「先读专项卡」标记；阶段验收仍以本文件每个阶段的「对应卡片」与 TODO 为准。

---

## 阶段 1 · 骨架与路由

**目标**：把「懒加载路由表 + 全局守卫 + 404 兜底」装回去，导航切换时标题跟着变、未知 id 自动改道。

**涉及文件**
- `src/router/index.js`（唯一 TODO 站点：`router.beforeEach`
- `src/App.vue`、`src/components/AppButton.vue`（只读，理解入口装配与基础组件）

**输入 / 输出**
- 输入：`to`（目标 RouteLocation）、`to.meta.title`、`collections.findById(to.params.id)`、`environments.list`。
- 输出：导航被放行（返回 `undefined`）或被改道（返回 `{ name: 'collections', query: { missing } }`）；副作用是 `document.title`。

**验收清单**
- [ ] `npm run build` 通过，`dist/index.html` 存在。
- [ ] 依次点击顶栏 5 个导航，浏览器标题变成「集合 · Vue 3 API 调试台」这类格式。
- [ ] 直接访问 `/collections/nope`，被跳回 `/collections?missing=nope`。
- [ ] 访问 `/collections/demo/requests/nope`，被跳回集合详情页并带 `missing` 参数。
- [ ] 访问 `/definitely-not-found`，展示 404 页面而不白屏。
- [ ] 守卫里没有在模块顶层调用 `useCollectionsStore()`（否则 pinia 未安装会报错）。

**对应卡片**：`@todo VUE3-10.2.3`；`@card` VUE3-1.2.1、VUE3-1.2.2、VUE3-1.2.3、VUE3-10.2.1；`专项卡` VUE3-11.1.1、VUE3-11.1.2、VUE3-11.2.1、VUE3-11.2.2、VUE3-11.4.1、VUE3-11.4.2、VUE3-11.4.3、VUE3-11.5.1。

---

## 阶段 2 · 状态与持久化

**目标**：实现 Pinia 持久化插件（`$subscribe` + `vue3-console:` 前缀）+ 四个 store 的 `hydrate()` 种子兜底。

**涉及文件**
- `src/stores/index.js`（插件 2.3.4）
- `src/stores/collections.js`（2.2.5 `replaceAll`）
- `src/stores/environments.js`（2.2.1 `hydrate`）
- `src/stores/settings.js`（2.2.2 `hydrate`，以及只读的 `watchEffect` 写 DOM）
- `src/stores/history.js`（2.3.1 `hydrate`）
- `src/main.js`、`src/App.vue`（只读：消费持久化结果）

**输入 / 输出**
- 输入：localStorage 里可能的 `vue3-console:<store.$id>` 快照；store 自带的种子数据。
- 输出：变化时写回快照；创建时若快照可用则调 `store.hydrate(saved)`，失败则回落到种子。

**验收清单**
- [ ] 切换深色主题后刷新页面，主题仍在；DevTools → Application → localStorage 出现 `vue3-console:settings`。
- [ ] 删除全部 `vue3-console:*` 键后刷新，页面回到三组种子集合、两个种子环境、空历史。
- [ ] 手动把 `vue3-console:collections` 改成非法 JSON，刷新后页面不白屏、回落种子数据。
- [ ] 插件里读的是订阅回调第二个参数 `$state`（不是解构出来的 `store` 代理）。
- [ ] `$subscribe` 传了 `{ detached: true }`（组件卸载后仍持久化）。

**对应卡片**：`@todo` VUE3-2.2.1、VUE3-2.2.2、VUE3-2.2.5、VUE3-2.3.1、VUE3-2.3.4；`@card` VUE3-2.1.1、VUE3-2.2.4；`专项卡` VUE3-12.1.1、VUE3-12.1.2、VUE3-12.2.1、VUE3-12.2.2、VUE3-12.3.1、VUE3-12.3.2、VUE3-12.5.1、VUE3-12.5.2、VUE3-12.5.3、VUE3-12.6.1、VUE3-12.6.2、VUE3-12.6.3。

---

## 阶段 3 · 集合 CRUD

**目标**：集合的增删改落到 store；列表页新建后跳转；详情页编辑标题实时保存。

**涉及文件**
- `src/stores/collections.js`（2.2.3：`createCollection` / `updateCollection` / `removeCollection`）
- `src/views/CollectionsView.vue`（3.1.5：`create()`）
- `src/views/CollectionDetailView.vue`（2.3.2 的 `draftName`、4.1.4 的 `watch` + `syncDraft`）
- `src/components/RequestMethodBadge.vue`、`AppPanel.vue`（只读）

**输入 / 输出**
- 输入：`{ name, description }`、集合 id、请求草稿 `{ method, name, url, headers[], params[] }`。
- 输出：新集合对象（含 `id`、`createdAt`、`requests: []`）；删除后该集合与它的历史仍保留（历史是独立 store）。

**验收清单**
- [ ] 列表页底部表单填写名称后提交，卡片数 +1，并跳到新集合详情。
- [ ] 详情页改标题，左侧列表与顶栏统计同步刷新（说明读的是同一个 store）。
- [ ] 详情页「添加请求」，新请求出现在列表，点进去可编辑。
- [ ] 详情页删除请求、列表页删除集合都有两步确认，确认后数据真的消失。
- [ ] 刷新页面后新增数据仍在（阶段 2 已完成的前提下）。

**对应卡片**：`@todo` VUE3-2.2.3、VUE3-2.3.2、VUE3-3.1.5、VUE3-4.1.4；`@card` VUE3-2.1.2、VUE3-2.1.3、VUE3-3.1.1；`专项卡` VUE3-12.4.1、VUE3-12.4.2、VUE3-12.4.3、VUE3-11.3.1、VUE3-11.3.2。

---

## 阶段 4 · 请求编辑与表单

**目标**：请求编辑页的本地草稿、脏标记、路由复用，以及 `AppInput` / `KeyValueEditor` 的 `v-model` 契约。

**涉及文件**
- `src/views/RequestDetailView.vue`（2.1.4 `draft` 响应式容器、4.1.5 `createDirtyWatcher`、4.1.6 路由参数 watch）
- `src/components/KeyValueEditor.vue`（7.3.1 props/emits 契约、7.2.1 `commit`）
- `src/components/AppInput.vue`（7.1.2 props、7.1.4 `handleInput`、7.2.2 emits、7.3.3 `$attrs` 透传）
- `src/components/AppButton.vue`（只读 `@change` 的消费方式）

**输入 / 输出**
- 输入：`request`（store 里的对象）、`draft`（本地副本）、KV 行数组 `{ key, value, enabled }`、输入框事件对象。
- 输出：`{ method, url, name, headers, params, body }` 整份草稿写回 store；`update:modelValue` / `change` 事件。

**验收清单**
- [ ] 输入框打字，父组件拿到 `update:modelValue`，但输入框不吞字、不跳光标。
- [ ] `type="password"` 能透传到内部 `<input>`（开发者工具检查 DOM 属性）。
- [ ] KV 表新增一行、编辑、勾选启用、删除，父组件都能收到新数组（不要直接改 props）。
- [ ] 改动未保存时出现「未保存」标记；点保存后标记消失；切到另一个请求时草稿随之切换。
- [ ] 在同一个组件实例里从 `/collections/demo/requests/demo` 切到另一个请求，表单内容跟着换。

**对应卡片**：`@todo` VUE3-2.1.4、VUE3-4.1.5、VUE3-4.1.6、VUE3-7.1.2、VUE3-7.1.4、VUE3-7.2.1、VUE3-7.2.2、VUE3-7.3.1、VUE3-7.3.3；`@card` VUE3-4.1.7、VUE3-7.1.3；`专项卡` VUE3-11.6.1、VUE3-11.6.2、VUE3-11.4.3、VUE3-11.2.3。

---

## 阶段 5 · 发送与响应

**目标**：实现 `useRequestRunner().send()`：拼 URL、环境变量替换、超时、取消、错误归一化，返回 `SendResult`。

**涉及文件**
- `src/composables/useRequestRunner.js`（9.1.1 `send`、2.2.6 `result` 用 `shallowRef`、4.2.3 `watchEffect` 清理、4.1.8 返回的 `stopEnvironmentWatch`、5.1.4 `onUnmounted` 清理）
- `src/components/ResponsePanel.vue`（只读：消费 `result`）
- `src/views/RequestDetailView.vue`（只读：调用 `runner.send`）

**输入 / 输出**
- 输入：`collection`、`request`、当前激活环境、`timeoutMs`（来自设置）。
- 输出：`SendResult { ok, status, statusText, durationMs, size, headers, body, error? }`；副作用是请求发出与加载状态切换。

**验收清单**
- [ ] 用默认集合里的 httpbin GET 请求发送，面板显示 `200`、耗时、体积、响应头。
- [ ] 超时设置改成 `1` 毫秒后发送，返回 `ok: false`、`status: 0`、`error: '请求超时'`，页面不报未捕获异常。
- [ ] 发送中再点一次发送（或切走页面）能 `abort` 上一个请求，不出现「旧响应覆盖新响应」。
- [ ] URL 里的 `{{变量}}` 被替换成激活环境的值；环境里没有的变量保留原样。
- [ ] 连发两次，`result` 引用确实换新（`shallowRef` 下也是新对象），面板随之刷新。

**对应卡片**：`@todo` VUE3-2.2.6、VUE3-4.1.8、VUE3-4.2.3、VUE3-5.1.4、VUE3-9.1.1；`@card` VUE3-9.1.2；`专项卡` VUE3-12.6.3、VUE3-11.5.2。

---

## 阶段 6 · 历史与重放

**目标**：每次发送写一条历史；超出上限截断最旧；历史页过滤/清空/重放。

**涉及文件**
- `src/stores/history.js`（3.1.2 `filtered` computed、4.1.1 监听 `historyLimit` 截断）
- `src/views/HistoryView.vue`（4.1.2 标题/状态过滤的 `watch`、3.1.3 `replay`）
- `src/views/RequestDetailView.vue`（只读：`history.add` 的调用点）

**输入 / 输出**
- 输入：`history.add({ method, url, status, ok, durationMs, size })`、`settings.historyLimit`、搜索关键字。
- 输出：变更后的 `entries` 数组（新的在前）；`replay` 把历史条目转成一次新的发送。

**验收清单**
- [ ] 发送成功后历史页多一条，字段完整（方法、URL、状态码、耗时、时间）。
- [ ] 把历史上限调到 10，连发 12 次，历史只剩 10 条且丢掉的是最旧的。
- [ ] 历史页按方法/状态筛选，列表即时收窄；点「清空」有确认，清空后显示空态。
- [ ] 历史页点「重放」，跳到请求详情并重新发送，历史再加一条。
- [ ] 刷新页面后历史从 localStorage 恢复（阶段 2 已完成的前提下）。

**对应卡片**：`@todo` VUE3-3.1.2、VUE3-3.1.3、VUE3-4.1.1、VUE3-4.1.2；`专项卡` VUE3-11.6.3、VUE3-12.5.3。

---

## 阶段 7 · 环境变量

**目标**：环境切换、变量表格编辑、`{{name}}` 替换在发送链路里生效。

**涉及文件**
- `src/stores/environments.js`（2.1.5 `setActive`）
- `src/views/EnvironmentsView.vue`（4.1.3 切换环境时的 `watch`、7.2.3 事件名大小写）
- `src/composables/useRequestRunner.js`（只读：消费 `resolveVariables`）

**输入 / 输出**
- 输入：环境 id、`{ name, value }` 变量行、URL 模板字符串。
- 输出：`activeId` 变化 + 持久化；变量替换后的 URL（`{{base}}` → `https://httpbin.org`）。

**验收清单**
- [ ] 两个环境之间切换，激活标记与详情区同步更新；刷新后保持。
- [ ] 编辑变量值后发送请求，实际请求 URL 用新值（看响应面板或 DevTools Network）。
- [ ] 环境页编辑变量不会丢行、不会把空行写进 store（`enabled` 为 false 的行保留但不参与替换）。
- [ ] 把占位实现里监听错的 `@change` 改成 `@update:model-value`，变量表改动会写回 store（对比改前的「改了不生效」）。

**对应卡片**：`@todo` VUE3-2.1.5、VUE3-4.1.3、VUE3-7.2.3；`专项卡` VUE3-11.3.2、VUE3-11.5.2、VUE3-12.6.2。

---

## 阶段 8 · 组件通信

**目标**：`provide/inject` 主题、`mitt` 事件总线、`AppPanel` 插槽、`AppButton` 属性透传与 `defineExpose`。

**涉及文件**
- `src/App.vue`（7.4.1 `provide('appMeta')`、7.4.2 把 `reactive` 对象作为注入值）
- `src/views/DashboardView.vue`（7.4.3 `requestBus.on/off`）
- `src/views/RequestDetailView.vue`（7.4.4 模板 ref + `defineExpose` 的边界）
- `src/components/AppButton.vue`（7.1.5 默认值、7.3.5 `inheritAttrs: false` + `$attrs`）
- `src/components/AppPanel.vue`（8.1.2 具名插槽、8.1.4 `$slots` 判断）
- `src/components/ResponsePanel.vue`（8.1.3 `meta` 插槽）
- `src/components/AppShell.vue`、`src/components/ToastHost.vue`（只读：注入方）

**输入 / 输出**
- 输入：`reactive({ theme, density, title })`、`emitter.on/emit`、插槽内容、`$attrs`。
- 输出：注入方读到的响应式对象；`AppButton` 渲染出的 `type`/`disabled` 等原生属性；面板头部插槽内容。

**验收清单**
- [ ] 切主题时，注入 `appMeta` 的子孙组件文案即时变化（不需要刷新、不需要 props 层层传）。
- [ ] Dashboard 的「公告」区域能收到总线广播；离开页面后不再收到（`off` 已解绑）。
- [ ] 请求详情页响应面板顶部出现「复制 cURL」按钮（走 `meta` 插槽）；没有传插槽时显示占位文案。
- [ ] `<AppButton type="submit">` 内部渲染出 `type="submit"`；`disabled` 生效且不会被内部默认值覆盖。
- [ ] 父组件通过 `ref` 只能调到 `scrollToTop`，访问别的成员为 `undefined`。

**对应卡片**：`@todo` VUE3-7.1.5、VUE3-7.3.5、VUE3-7.4.1、VUE3-7.4.2、VUE3-7.4.3、VUE3-7.4.4、VUE3-8.1.2、VUE3-8.1.3、VUE3-8.1.4；`@card` VUE3-2.3.3、VUE3-7.1.1、VUE3-7.3.2、VUE3-7.3.4、VUE3-8.1.1、VUE3-10.2.2；`专项卡` VUE3-11.2.3、VUE3-12.6.3。

---

## 阶段 9 · 生命周期与清理

**目标**：定时器/订阅在卸载时清干净；`nextTick` + 模板 ref 操作新渲染的行；`watch` 的返回值就是停止函数。

**涉及文件**
- `src/components/AppShell.vue`（5.1.1 `onMounted` 起时钟、5.1.5 `onUnmounted` 清时钟）
- `src/composables/useToast.js`（9.1.3 定时器与自动消失）
- `src/components/ResponsePanel.vue`（5.1.3 `onUpdated` 守卫）
- `src/components/KeyValueEditor.vue`（6.1.1 `:ref` 回调、6.1.2 `setRowInput`、6.1.5 `addRow` 后 `nextTick`）
- `src/views/RequestDetailView.vue`（6.1.3 `panelRef` 调用时机）
- `src/composables/useRequestRunner.js`（只读：`onUnmounted` 清理）

**输入 / 输出**
- 输入：组件挂载/卸载时机、`nextTick()` 返回的 Promise、`watch` 返回的停止函数。
- 输出：`setInterval` 的 id 被 `clearInterval`；`inputRefs` 数组里的 DOM 元素；滚动位置复位。

**验收清单**
- [ ] 来回切换页面 3 次，DevTools Performance/Memory 里 `setInterval` 数量不增长（时钟只有一个）。
- [ ] 连发两次 toast，2 秒后自动消失；手动关闭也能清掉对应定时器（不会 4 秒后「幽灵消失」）。
- [ ] KV 表点「添加」后新行的输入框自动聚焦（说明 `nextTick` 之后才能拿到 DOM）。
- [ ] 长响应体滚动到底部再发一次请求，面板回到顶部；切换「响应头」标签时不会被强行拉回顶部。
- [ ] 路由离开再进入，历史页/详情页没有残留的 `watch` 回调在跑。

**对应卡片**：`@todo` VUE3-5.1.1、VUE3-5.1.3、VUE3-5.1.5、VUE3-6.1.1、VUE3-6.1.2、VUE3-6.1.3、VUE3-6.1.5、VUE3-9.1.3；`@card` VUE3-1.1.1、VUE3-1.1.2、VUE3-1.1.3、VUE3-1.1.4、VUE3-5.1.2、VUE3-5.1.6、VUE3-6.1.4、VUE3-9.1.4；`专项卡` VUE3-11.4.3、VUE3-12.5.2。

---

## 阶段 10 · 设置与数据

**目标**：设置页单位换算、`watchEffect` 维护派生文案、数据页导入/导出/重置。

**涉及文件**
- `src/views/SettingsGeneralView.vue`（3.1.4 `timeoutSeconds` 可写 computed、4.2.1 `lastChangeAt` 的 `watchEffect`）
- `src/views/SettingsDataView.vue`（10.1.1 存储用量插值）
- `src/stores/settings.js`（只读：`update` 的夹取、`reset`、`watchEffect` 写 DOM）

**输入 / 输出**
- 输入：用户输入的秒数/条数、`usage = storageUsage()`、导入的 JSON 文件文本。
- 输出：`timeoutMs`（毫秒）、`historyLimit`（夹取到 1–500）、`usageText` 文案、导入后各 store 的快照。

**验收清单**
- [ ] 超时输入 `5`，store 里是 `5000`；输入 `0` 表示不设超时；输入负数被夹到 0。
- [ ] 历史上限输入 `9999` 被夹取为 500，输入框读回的是真值（不会停在 9999）。
- [ ] 改任意设置后，「最近修改」时间立刻刷新（说明 `watchEffect` 收到了依赖变化）。
- [ ] 数据页显示「已占用：N 个键 · 约 X KB」，导出 JSON 能下载、文件含 `app`/`version`/`data`。
- [ ] 导入刚导出的文件，数据恢复；导入非 JSON 文件只弹错误提示，页面不崩。
- [ ] 「重置全部数据」两步确认后 localStorage 清空、页面重载回到种子数据。

**对应卡片**：`@todo` VUE3-3.1.4、VUE3-4.2.1、VUE3-10.1.1；`@card` VUE3-4.2.2、VUE3-10.1.2；`专项卡` VUE3-11.5.3、VUE3-12.5.2、VUE3-12.6.2。

---

## 阶段总览

| 阶段 | 主题 | todo 数 | card 数 | 主要文件 |
| --- | --- | --- | --- | --- |
| 1 | 骨架与路由 | 1 | 4 | `src/router/index.js` |
| 2 | 状态与持久化 | 5 | 2 | `src/stores/*` |
| 3 | 集合 CRUD | 4 | 3 | `stores/collections.js`、`CollectionsView`、`CollectionDetailView` |
| 4 | 请求编辑与表单 | 9 | 2 | `RequestDetailView`、`KeyValueEditor`、`AppInput` |
| 5 | 发送与响应 | 5 | 1 | `useRequestRunner.js` |
| 6 | 历史与重放 | 4 | 0 | `stores/history.js`、`HistoryView` |
| 7 | 环境变量 | 3 | 0 | `stores/environments.js`、`EnvironmentsView` |
| 8 | 组件通信 | 9 | 6 | `App.vue`、`AppButton`、`AppPanel`、`ResponsePanel` |
| 9 | 生命周期与清理 | 8 | 8 | `AppShell`、`useToast`、`KeyValueEditor` |
| 10 | 设置与数据 | 3 | 2 | `SettingsGeneralView`、`SettingsDataView` |

合计：51 个 `@todo` + 28 个 `@card` = 79 个编号，全部来自 `content/cards/catalog.json`。
