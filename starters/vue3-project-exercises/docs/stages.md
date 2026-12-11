# 分阶段 TODO

本文件按 `src/stages/` 的目录顺序写，**阶段编号与目录一一对应**：01-shell、02-workbench、03-collections、04-detail、05-history、06-environments、07-feedback、08-pinia、09-router、10-integration。

每个阶段都按“目标 → 文件导览 → 步骤 → 完成标准 → 自测”写。练习版的原则是：结构、状态、组件契约和模板已经给好，只把主工作流留成 TODO；不要从零搭架子，也不要整页复制参考版。

> 关于构建：不需要每完成一个阶段就跑一次构建。日常用 `npm run dev` 自测，最后在阶段 10 统一跑一次 `npm run build` 作为交付检查。

## 阶段与知识点对照

| 阶段 | 目录 | 主要知识点 | 代码状态 |
| --- | --- | --- | --- |
| 01 | `01-shell` | createApp、Pinia/Router 安装顺序、provide/inject、RouterLink/RouterView | 无 TODO，阅读 + 小改动 |
| 02 | `02-workbench` | ref/reactive、toRefs、computed、watch/watchEffect、模板 ref、v-model/$attrs、具名插槽、组合式函数 | `HomeView.vue` 有 7 处 TODO |
| 03 | `03-collections` | Setup Store、getters/actions、storeToRefs、路由参数、作用域插槽 | 集合 store 8 个 action + 两个页面 7 处 TODO |
| 04 | `04-detail` | toRef、reactive 草稿、watch、onBeforeRouteLeave | 4 处 TODO |
| 05 | `05-history` | Setup Store、数组上限、query 同步、编程式导航 | 历史 store 3 个 action + 页面 5 处 TODO |
| 06 | `06-environments` | Options Store、getters、可写 computed、跨组件共享 | 环境 store 3 个 action + 页面 2 处 TODO |
| 07 | `07-feedback` | mitt、组合式函数、生命周期清理、定时器清理 | 无 TODO，阅读 + 验证 |
| 08 | `08-pinia` | Pinia 专项：Setup Store、Options Store、state/getters/actions、storeToRefs、$patch、$subscribe、插件、跨 store、持久化；设置页作为载体 | `pinia.js` 3 处 TODO + `settings.js` 3 个 action |
| 09 | `09-router` | 动态/嵌套路由、beforeEnter、beforeEach、afterEach、scrollBehavior、404 | `index.js` 有 4 处 TODO |
| 10 | `10-integration` | 全流程、边界、错误状态、持久化 | 无源码，按清单验收 |

组件契约（v-model、`$attrs`、props/emits、具名插槽、作用域插槽）不再单独占一个阶段，而是分散在 02（AppInput、KeyValueEditor、ResponsePanel）、03（RequestList）和 07（ToastHost）的阅读任务里。

## 01 应用外壳与入口

**目标**：理解项目怎样启动、导航从哪里来、全局设置怎样提供。

**文件导览**

| 文件 | 角色 | 本阶段 |
| --- | --- | --- |
| `src/main.js` | 创建应用；先 `use(pinia)` 再 `use(router)`；挂载 | 读 |
| `src/stages/01-shell/App.vue` | 外壳：导航、`RouterView`、`provide('appSettings')`、`ToastHost` | 读 + 小改动 |
| `src/styles.css` | 全站类名与布局 | 只读，不要改 |
| `src/stages/09-router/index.js` | 路由表 | 只读；阶段 09 才补守卫 |

**步骤**

1. 读 `src/main.js`，说出 `createApp`、`use(pinia)`、`use(router)`、`mount` 的顺序，以及为什么 Pinia 要先安装。
2. 读 `App.vue`，找出 5 个导航链接、`<RouterView />` 的位置和 `provide` 的键名。
3. 启动开发服务器，依次打开 `/`、`/collections`、`/history`、`/settings/general`、一个不存在的地址。
4. 把导航里的“集合”改成“我的集合”，刷新观察；再改回原文案。
5. 在 `ResponsePanel.vue` 里搜索 `inject('appSettings')`，确认它和 `App.vue` 的 `provide` 对得上。

**完成标准**

- [ ] 能画出“main.js → App.vue → RouterView → 各阶段页面”的启动/渲染链。
- [ ] 能说出 Pinia 和 Router 的安装顺序，以及顺序反了会报什么错。
- [ ] 5 个导航都能到达；`/settings` 自动变成 `/settings/general`。
- [ ] 不存在的地址显示 404，而不是白屏。
- [ ] `provide` / `inject` 的键名一致，改键名后能解释为什么会失效。
- [ ] 除导航文案外，没有改动功能、类名或路由。

**自测**

```bash
npm run dev
```

打开 `http://127.0.0.1:5176/`，逐个点导航；地址栏直接输入 `http://127.0.0.1:5176/settings` 和 `http://127.0.0.1:5176/no-such-page`。控制台应无报错。

## 02 请求工作台

**目标**：完成“填写请求 → 发送 → 展示响应 → 记录历史 → 保存到集合”的主流程。

**文件导览**

| 文件 | 角色 | 本阶段 |
| --- | --- | --- |
| `HomeView.vue` | 工作台页面：草稿、发送、历史重放、保存 | **主战场，7 处 TODO** |
| `useRequestRunner.js` | fetch、AbortController、超时、计时、卸载清理 | 读契约，不要改 |
| `ResponsePanel.vue` | 响应区：状态码、耗时、JSON/文本、错误 | 读，不要改 |
| `AppInput.vue` | `v-model` + `$attrs` + `defineExpose` | 读，不要改 |
| `KeyValueEditor.vue` | 数组行的增删，props 不可直接改 | 读，不要改 |
| `AppPanel.vue` | 具名插槽（header/actions/footer） | 读，不要改 |
| `format.js` | `interpolate`、`appendQuery`、`toHeaderObject` 等纯函数 | 读，可直接调用 |

**步骤**（对应源码里的 `TODO 阶段 02`）

1. `resolvedUrl` 的 computed getter：先用 `interpolate(url.value, variables.value)` 替换环境变量，再用 `appendQuery(...)` 拼接 `draft.params`。
2. `watchEffect`：按 `method.value`、`url.value` 设置 `document.title`。注意 Router 的 `afterEach` 也会按 `meta.title` 设标题，进入页面后本效应会覆盖成动态标题，两者都保留。
3. `loadReplay(id)`：从 `historyStore.entries` 找到记录，把 `request`（没有就用记录本身）填回 `draft`；有 `collectionId` 时同步选中集合；最后用 `router.replace({ name: 'home' })` 清掉 `replay` 参数。
4. `watch(() => route.query.replay, ...)`：有 id 时调用 `loadReplay(String(id))`。
5. `onMounted`：聚焦 URL 输入框、默认选中第一个集合、按 `route.query.replay` 重放。
6. `submit()`：URL 为空时提示并返回；否则 `await send({ method, url: resolvedUrl.value, headers: draft.headers, body: body.value, timeout: settings.timeout })`；只有 `response.value` 存在才调用 `historyStore.record(...)`。
7. `saveRequest()`：没有选中集合时提示并跳 `/collections`；否则 `addRequest(...)`，用返回对象的 `id` 跳到 `request-detail`。

**完成标准**

- [ ] 默认 `GET {{baseUrl}}/posts/1` 能拿到 200，状态码、耗时、JSON 出现在右侧。
- [ ] 实际请求行随环境变量和 Query 参数变化。
- [ ] 发送中按钮显示“停止”，点击后错误区显示“请求已取消，或超过设定时间。”
- [ ] 成功后 `/history` 多一条；点“重放”回到工作台，草稿被填回，地址栏的 `replay` 被清掉。
- [ ] 选集合后保存，地址变成 `/collections/:collectionId/requests/:requestId`。
- [ ] 没有在页面里另写 fetch/AbortController，也没有把 `draft` 解构成普通值。

**自测**

1. 默认发一次 GET，确认右侧响应。
2. 把 URL 改成 `{{baseUrl}}/posts/999999`，确认 404 也照常展示而不是抛异常。
3. 在设置页把超时改成 1000，再请求一个慢接口，观察取消文案。
4. 发送后去历史页重放，再回工作台看草稿。
5. 新建集合后保存请求，刷新详情页确认数据还在（需要阶段 08 的插件）。

## 03 集合与请求列表

**目标**：用 Pinia 管理集合，完成列表、搜索、创建、删除、集合详情和请求列表。

**文件导览**

| 文件 | 角色 | 本阶段 |
| --- | --- | --- |
| `collections.js` | Setup Store：`byId`、`requestById`、`addCollection`、`addRequest`、`updateRequest`、`removeRequest`、`removeCollection`、`reset` | **8 个 action TODO** |
| `CollectionsView.vue` | 集合列表、query 搜索、创建、删除 | **5 处 TODO** |
| `CollectionDetailView.vue` | 集合详情、新建请求、删除集合 | **2 处 TODO** |
| `RequestList.vue` | 请求列表 + `#actions` 作用域插槽 | 读，不要改 |

**步骤：先补数据层**

按 `collections.js` 中每个函数上方的契约补 8 个 action：`byId`/`requestById` 返回对象或 `undefined`；`addCollection` 返回新集合；`addRequest` 深复制 `params`/`headers`、集合不存在返回 `null`；`updateRequest` 用 `Object.assign` 合并；`removeRequest` 用 `filter` 重建子数组；`removeCollection` 删除后调用 `useHistoryStore().removeForCollection`；`reset` 用 `seedCollections()` 生成新数组。

**步骤：再接页面**

1. `CollectionsView.vue` 的 `filtered`：关键字去空格转小写；空则返回全部；否则按 `name` 或 `description` 包含判断。
2. `watch(q, ...)`：用 `router.replace` 把 `q` 写回 `route.query`；空字符串写成 `undefined`。
3. `watch(() => route.query.q, ...)`：把地址栏的值同步回 `q.value`；刷新、后退都要生效。
4. `createCollection()`：名称为空时警告；否则 `addCollection`、清空表单、提示、跳到集合详情。
5. `removeCollection(collection)`：`confirm` 后调用 `removeCollection(collection.id)`，提示删除成功。
6. `CollectionDetailView.vue` 的 `addRequest()`：调用 `addRequest(collectionId.value, {...})`，用返回对象跳到请求详情。
7. `removeCollection()`：确认后删除当前集合，提示并跳回 `/collections`。
8. 读 `RequestList.vue` 的作用域插槽：父级通过 `#actions="{ request }"` 拿到当前行。

**完成标准**

- [ ] 输入关键字，列表实时减少，地址栏出现 `?q=xxx`；刷新后筛选还在。
- [ ] 清空关键字恢复全部，地址栏没有 `q`。
- [ ] 空名称被拦截；创建成功跳到 `/collections/:collectionId`。
- [ ] 删除前有确认；删除后列表少一项，请求计数同步减少。
- [ ] 集合详情刷新仍能显示；不存在的集合显示“集合不存在。”
- [ ] “新建请求”后跳到请求详情；请求列表右侧操作来自插槽，不是 `RequestList` 内部写死。
- [ ] 删除集合后历史页里该集合的记录一起消失（`collections.removeCollection` 调了 history store）。

**自测**

1. 造 3 个集合，搜索其中一个的字，再清空。
2. 刷新页面，确认 `?q=` 和列表一致。
3. 创建集合后立刻删除，确认确认框和跳转。
4. 进入集合详情，新建请求，再返回列表看计数。
5. 直接访问 `/collections/不存在的id`，阶段 09 完成后应被重定向回列表。

## 04 编辑与离开守卫

**目标**：编辑已有请求、保存、删除，并在有未保存修改时拦截离开。

**文件导览**

| 文件 | 角色 | 本阶段 |
| --- | --- | --- |
| `RequestDetailView.vue` | 草稿、脏标记、保存/删除、组件内守卫 | **4 处 TODO** |
| `collections.js` | `requestById`、`updateRequest`、`removeRequest` | 阶段 03 已补，直接用 |
| `AppInput.vue` / `KeyValueEditor.vue` | 表单控件 | 读契约 |

**步骤**

1. `watch([collectionId, requestId], ...)`：从 `saved()` 取源数据；不存在就返回；把字段复制进 `draft`，`params` / `headers` 逐行 `{ ...row }`；`dirty.value = false`。
2. 确认 `watch` 的第三个参数是 `{ immediate: true }`，否则首次进入草稿是空的。
3. `save()`：把 `draft` 的普通字段（数组先 `map` 成新对象）传给 `updateRequest(...)`；成功后清 `dirty` 并提示。
4. `remove()`：确认后 `removeRequest(...)`，提示并跳回集合详情。
5. `onBeforeRouteLeave`：`dirty` 为假返回 `true`；否则返回 `window.confirm('这个请求还没保存，确定离开吗？')` 的布尔值。

**完成标准**

- [ ] 首次进入，表单被 store 数据填满；此时返回不弹确认。
- [ ] 改任意字段后返回会弹确认；取消留在原页，确定才离开。
- [ ] 保存后脏标记清空，再返回不弹确认；刷新后修改仍在。
- [ ] 删除请求后回到集合详情，列表少一项。
- [ ] 没有直接编辑 store 里的对象（草稿和持久化数据分离）。
- [ ] 守卫返回 `false` 能取消导航，而不是返回 `undefined` 却以为拦住了。

**自测**

1. 从集合详情进入编辑页，改名称后点“返回集合”，取消一次、确定一次。
2. 保存后刷新，确认值还在。
3. 只切换下拉方法但不保存，返回时也应弹确认。
4. 删除请求，确认回到集合详情且请求数减少。

## 05 历史与 query

**目标**：记录最近请求，支持按方法筛选、重放和清空。

**文件导览**

| 文件 | 角色 | 本阶段 |
| --- | --- | --- |
| `history.js` | Setup Store：`record`、`removeForCollection`、`clear`，最多 50 条 | **3 个 action TODO** |
| `HistoryView.vue` | 列表、方法筛选、重放、清空 | **5 处 TODO** |
| `format.js` | `formatTime`、`statusClass` | 直接用 |

**步骤：先补数据层**

补 `history.js` 的 3 个 action：`record` 先给 `id`/`at`/`status`/`elapsed` 默认值，再让 `...entry` 覆盖，`unshift` 后 `slice(0, 50)`；`removeForCollection` 用 `filter` 保留其他集合；`clear` 重新赋值为空数组。默认字段要写在 `...entry` 前面，否则调用方传的 `status` 会被 0 覆盖。

**步骤：再接页面**

1. `filtered`：`method` 为 `'all'` 返回 `entries.value`，否则按 `entry.method === method.value` 过滤。
2. `watch(() => route.query.method, ...)`：地址栏值同步进 `method`，空则 `'all'`。
3. `watch(method, ...)`：用 `router.replace` 写回 query；`'all'` 写成 `undefined`。
4. `replay(entry)`：`router.push({ name: 'home', query: { replay: entry.id } })`。
5. `clear()`：空列表直接返回；否则 `confirm` → `historyStore.clear()` → 提示。

**完成标准**

- [ ] 默认显示全部；切到 GET 只剩 GET，地址栏出现 `?method=GET`。
- [ ] 刷新后筛选保持；前进/后退跟着 query 变。
- [ ] 点“重放”回到工作台，URL 带 `?replay=...`，草稿被填回（依赖阶段 02 的 `loadReplay`）。
- [ ] 清空后显示空状态，刷新也不会复活。
- [ ] 历史最多 50 条；删除集合后相关历史被一起清掉。
- [ ] `record` 连续写入 51 条后仍是 50 条，且最新一条在数组最前。

**自测**

1. 发 3 个不同方法的请求。
2. 在历史页切方法、刷新、后退。
3. 重放一条，确认方法/URL/参数/请求头都被带回。
4. 清空历史，刷新确认仍为空。

## 06 环境变量

**目标**：用环境变量替换 URL 占位符，理解 Options Store 与可写 computed。

**文件导览**

| 文件 | 角色 | 本阶段 |
| --- | --- | --- |
| `environments.js` | Options Store：`items`、`activeId`、`setActive`、`setVariable`、`addEnvironment` | **3 个 action TODO** |
| `EnvironmentsView.vue` | 环境切换、baseUrl 编辑、新增环境 | **2 处 TODO** |
| `HomeView.vue` | 消费 `activeEnvironment.variables` | 阶段 02 的 `resolvedUrl` |

**步骤：先补数据层**

补 `environments.js` 的 3 个 action：`setActive` 先 `some` 校验 id 再写 `this.activeId`；`setVariable` 找不到环境时静默返回，找到后只写 `variables[key]`；`addEnvironment` 生成 `uid('env')`、初始 `baseUrl`，push 后把 `activeId` 指向新环境并 `return` 新对象。注意这是 Options Store，用 `this` 访问 state。

**步骤：再接页面**

1. `baseUrl` 的可写 computed：getter 返回 `active.value?.variables.baseUrl || ''`；setter 在 `activeId` 存在时调用 `store.setVariable(activeId.value, 'baseUrl', value)`。
2. `add()`：用 `newName.value.trim() || '新环境'` 调 `addEnvironment`，清空输入并提示（用返回对象的 `name`；该 action 会自动选中新环境）。
3. 回到工作台，确认 `{{baseUrl}}` 被替换（依赖阶段 02 的 `resolvedUrl`）。

**完成标准**

- [ ] 切换环境下拉，baseUrl 输入框跟着变。
- [ ] 改 baseUrl 后回工作台，“实际请求”行使用新值。
- [ ] 刷新后环境与变量还在（依赖阶段 08 的持久化插件）。
- [ ] 添加环境后下拉多一项，并自动选中新环境。
- [ ] 没有在 setter 里直接改 `active.value.variables`，而是走 action。
- [ ] `addEnvironment` 返回新环境对象，且 `items.length` 加一、`activeId` 指向它。

**自测**

1. 把 baseUrl 改成 `https://jsonplaceholder.typicode.com`，回工作台看实际请求。
2. 故意把 baseUrl 改空，确认页面不崩（显示 `{{baseUrl}}` 或空值可解释）。
3. 新增“本地 Mock”，刷新后确认还在。
4. 只写 getter 不写 setter，观察控制台只读 computed 的警告，再补 setter。

## 07 通知与事件总线

**目标**：用 mitt 把“保存、删除、错误”等反馈送到全局 Toast，并在卸载时清理。

**文件导览**

| 文件 | 角色 | 本阶段 |
| --- | --- | --- |
| `emitter.js` | `mitt()` 单例事件总线 | 读 |
| `useToast.js` | 组合式函数：`show(message, type)` → `emitter.emit('toast', ...)` | 读 |
| `ToastHost.vue` | 订阅事件、2.6 秒自动移除、卸载清理 | 读 + 验证 |

本阶段源码已经完整，没有 TODO。练习重点是读懂“发布 / 订阅 / 清理”三段，并确认所有页面都在用同一个 `show`。

**步骤**

1. 读 `emitter.js`，说出为什么只创建一个 `mitt()` 实例。
2. 读 `useToast.js`：它没有状态，只把参数转成事件。
3. 读 `ToastHost.vue`：`onMounted` 订阅、`push` 记录定时器、`onUnmounted` 取消订阅并清空定时器。
4. 在任一页面的按钮回调里临时调用 `toast.show('测试通知', 'warn')`，观察样式与 2.6 秒消失。
5. 连续快速触发 3 次，切走路由，确认没有残留回调或控制台告警；把临时调用删掉。

**完成标准**

- [ ] 保存/删除/重置等操作会出现通知，2.6 秒后消失。
- [ ] 连续触发不会互相覆盖，也不会留下无法清除的定时器。
- [ ] 切走页面后事件订阅被取消，不再更新已销毁组件。
- [ ] 能说出 `useToast` 与 `ToastHost` 的分工，以及为什么不在每个页面各写一份。
- [ ] 能指出 `mitt`、`onUnmounted`、`clearTimeout` 各自解决什么问题。

**自测**

1. 在工作台保存请求，看右下角提示。
2. 在设置数据页重置，看提示。
3. 快速点 3 次保存，等 3 秒，确认全部消失。
4. 打开 DevTools 的 Performance/Memory 不必做；只检查切页后控制台无异常即可。

## 08 Pinia 专项：Store、插件与持久化

**目标**：把分散在各页的 Pinia 用法集中成一个专项：Setup Store / Options Store、state / getters / actions、storeToRefs、`$patch`、`$subscribe`、插件、跨 store。设置页只是载体，不是本阶段的目的。先读同目录的 `PINIA.md`，再读本阶段文件。

**先建立全量索引**：`03-collections` 是 Setup Store，`05-history` 是 Setup Store + 跨 store，`06-environments` 是 Options Store，`08-pinia` 是插件与 `$patch` / `$subscribe`，`10-integration` 验证持久化。读完本阶段，应当能解释“为什么项目里同时出现两种 store 写法”。

**文件导览**

| 文件 | 角色 | 本阶段 |
| --- | --- | --- |
| `PINIA.md` | Pinia 全量索引：两种 Store、state/getters/actions、storeToRefs、$patch、$subscribe、插件、跨 store | 先读 |
| `pinia.js` | `createPinia` + 插件：`readAll`、`writeAll`、按 `$id` 恢复、`$subscribe` 写回 | **3 处 TODO** |
| `settings.js` | Options Store：`compact`、`timeout`、`toggleCompact`、`setTimeout`、`reset` | **3 个 action TODO** |
| `SettingsView.vue` | 设置外壳 + 嵌套 `RouterView` | 读 |
| `SettingsGeneralView.vue` | 通用设置、`$patch`、provide/inject | 读，不要改 |
| `SettingsDataView.vue` | 重置集合/历史/设置 | 读，不要改 |
| `OptionsApiLab.vue` / `OptionsApiChild.vue` | `$refs` / `$parent` 旧写法对照 | 读，不要改 |

**步骤：先补数据层**

补 `settings.js` 的 3 个 action：`toggleCompact` 取反 `this.compact`；`setTimeout` 先 `Number(value)`，`NaN` 回 `10000`，再 clamp 到 1000–60000；`reset` 用 `this.$patch({ compact: false, timeout: 10000 })` 一次恢复两个字段。三个 action 都只改 state，不发请求。

**步骤：再接页面与插件**

1. `readAll()`：`JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}')`，用 `try/catch`，失败返回 `{}`。
2. `writeAll(value)`：`JSON.stringify` 后 `setItem`；失败时吞掉异常。
3. `pinia.use(({ store }) => {...})`：先按 `store.$id` 取快照并 `$patch` 恢复，再 `$subscribe((_mutation, state) => {...}, { detached: true })` 写回；写回前重新 `readAll()`，保留其他 store 的快照，值用深拷贝去掉 Proxy。
4. 打开设置页，验证 `compact`、`timeout` 两个控件与 store 同步；`timeout` 会被 clamp 到 1000–60000。
5. 读 `OptionsApiLab`：`this.$refs.child.focus()`、`this.$parent.receive(...)`，说出组合式 API 下更推荐的替代写法。
6. 读数据页：一次动作跨三个 store，确认重置前有 `confirm`。

**完成标准**

- [ ] `/settings/general` 改超时或紧凑模式，刷新后保持。
- [ ] localStorage 只有 `vue3-api-console-v1` 一个键，内部按 `collections` / `history` / `environments` / `settings` 分组。
- [ ] 把该键改成非法 JSON 后刷新，应用仍能启动并回默认值。
- [ ] 删除集合、发请求、重放之后刷新，三份数据都还在。
- [ ] `/settings` 重定向到 `/settings/general`；两个子页只切换内容区。
- [ ] 能解释 `$patch`、`$subscribe`、`detached: true`、深拷贝各自的作用。
- [ ] 三个 action 的边界正确：500→1000、999999→60000、abc→10000；`reset` 一次恢复两个默认值。
- [ ] 能说出 `$refs` / `$parent` 为什么在新代码里不推荐。

**自测**

1. 改设置 → 刷新 → 值还在；清空 localStorage → 刷新 → 回默认。
2. DevTools → Application → Local Storage，检查键名和 JSON 结构。
3. 手动把值改成 `{oops`，刷新，确认不白屏。
4. 发请求、建集合、清历史，刷新后逐一核对。
5. 在设置数据页点“重置本地数据”，取消一次、确定一次。

## 09 路由与守卫

**目标**：把动态路由、嵌套路由、懒加载、三类守卫、`meta`、`scrollBehavior` 和 404 串起来。

**文件导览**

| 文件 | 角色 | 本阶段 |
| --- | --- | --- |
| `index.js` | 路由表（已给）+ 4 处 TODO：`beforeEnter`、`beforeEach`、`afterEach`、`scrollBehavior` | **主战场** |
| `NotFoundView.vue` | 404 页，读取 `route.fullPath` | 读，不要改 |
| `RequestDetailView.vue` | 组件内守卫 `onBeforeRouteLeave` | 阶段 04 完成 |
| `HomeView.vue` | `watchEffect` 动态标题 | 阶段 02 完成 |

**步骤**

1. `collection-detail` 的 `beforeEnter`：用 `useCollectionsStore().byId(String(to.params.collectionId))` 判断；不存在返回 `{ name: 'collections' }`。记得在文件顶部 import store。
2. `router.beforeEach`：只处理 `to.name === 'request-detail'`；集合不存在回 `collections`；请求不在集合里回 `collection-detail`（带 `collectionId`）；其余返回 `true`。
3. `router.afterEach`：`document.title = `${to.meta.title || 'API 调试台'} · API 调试台``。标题只在这里设一次；工作台的动态标题由阶段 02 的 `watchEffect` 覆盖，两者都保留。
4. `scrollBehavior(to, from, savedPosition)`：优先 `savedPosition`；再 `to.hash` → `{ el: to.hash, behavior: 'smooth' }`；否则 `{ top: 0 }`。
5. 保留最后一条 `/:pathMatch(.*)*` 通配路由，确认 404 能显示完整地址。

**完成标准**

- [ ] 地址栏输入 `/collections/不存在的id` 被重定向到 `/collections`，控制台无报错。
- [ ] 请求详情对应的集合/请求被删后再刷新，会被送回集合列表或集合详情。
- [ ] 每个页面切换后标签标题是“页面名 · API 调试台”；工作台改 URL 后标题跟着变。
- [ ] 长页面滚到底后点导航回顶部；浏览器后退恢复原滚动位置。
- [ ] `/settings` 自动变成 `/settings/general`，只渲染一次外层布局。
- [ ] 三类守卫的返回值（`true` / `undefined` / `false` / 路由地址）能各举一例。
- [ ] 没有在守卫里做登录鉴权（本练习只校验数据是否存在）。

**自测**

1. 手改 URL 里的 id，观察重定向。
2. 在两个标签页里，一个删集合，另一个刷新详情。
3. 逐页看标签标题；改工作台 URL 再看。
4. 打开一个长列表页滚到底，点导航再后退。
5. 访问 `/settings`、`/settings/data`、`/no-such`。

## 10 集成验收

**目标**：按用户路径走一遍，确认所有知识点都有落点，而不是只跑到首页。

**文件导览**

| 文件 | 角色 | 本阶段 |
| --- | --- | --- |
| `docs/stages.md`（本文件） | 验收清单与自测路径 | 主文档 |
| `README.md`（项目根） | 项目说明、阶段表、参考版说明 | 对照 |
| `src/stages/01-shell` … `09-router` | 所有页面与 store | 逐项验收 |

本阶段没有新增源码；工作是把前 9 个阶段连起来，并记录仍不理解的点。

**步骤**

1. 从空 localStorage 开始，走一遍：发请求 → 存历史 → 建集合 → 保存请求 → 编辑 → 删除。
2. 故意制造边界：空集合、空历史、空名称、404 响应、超时、取消。
3. 验证持久化：刷新、关标签页再开、手改坏 localStorage。
4. 验证路由：不存在的集合/请求 id、`/settings` 重定向、404、标题、滚动。
5. 验证反馈：保存/删除/重置都有 toast，且不叠加残留。
6. 跑一次 `npm run build`，确认生产构建通过；不要求提交 dist。

**完成标准**

- [ ] 第 1 步的完整链路不手工改代码就能走通。
- [ ] 每个空状态都有可读文案，不是白屏。
- [ ] 请求失败、超时、取消三种情况都有可见反馈，页面不崩。
- [ ] 刷新后集合、历史、环境、设置都还在；坏数据能回默认。
- [ ] 三类守卫都实际触发过，且返回值符合预期。
- [ ] 控制台无未处理异常、无 Vue 警告（如水合、只读 computed、卸载后更新）。
- [ ] 能不看参考版，口述每个阶段的核心 API 和一处常见错误。
- [ ] `npm run build` 成功；如果失败，能定位到是哪个阶段引入的问题。

**自测**

按下面的顺序操作，每步都刷新一次页面：

1. `/` 发默认 GET → 看响应 → 保存到新建集合。
2. `/history` 筛选 → 重放 → 确认草稿。
3. `/collections` 搜索 → 新建 → 进详情 → 新建请求 → 编辑 → 保存 → 删除请求 → 删除集合。
4. `/environments` 改 baseUrl → 回工作台确认实际请求变化。
5. `/settings/general` 改紧凑模式/超时 → 刷新；`/settings/data` 重置。
6. 手改 `/collections/xxx`、`/collections/xxx/requests/yyy`、`/no-such`。
7. 最后跑 `npm run build`。
