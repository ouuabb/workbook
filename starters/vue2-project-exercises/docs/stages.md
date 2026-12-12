# Vue 2 练习版 · 十阶段练习手册

> 本文件按源码里的 `@todo` / `@card` 标记整理，阶段编号与注释中的「阶段 N」一一对应。
> 参考版源码在 `../vue2-project`；练习版只做减法：保留目录、页面、组件、样式与数据结构，
> 把 45 张核心卡改成 `@todo`，其余 34 张保持 `@card` 只读讲解。
>
> Vue Router 3 / Vuex 的专项填空在 `src/practice/vue2-router-vuex/`，
> 说明见 [`vue2-router-vuex-stages.md`](vue2-router-vuex-stages.md)。专项 TODO 不计入 79 卡统计。

## 怎么用

1. 按阶段顺序阅读对应文件里的 `@card` 注释，理解 Vue 3 写法与 Vue 2 的对应关系。
2. 找到 `@todo VUE3-x.y.z`：目标、输入、输出、验收都写在注释里；占位实现保证项目可构建、页面可打开。
3. 实现后先跑该阶段的验收命令，再跑 `npm run check:coverage` 确认没有误删标记。

| 阶段 | 主题 | `@todo` 数量 | 主要文件 |
| --- | --- | --- | --- |
| 1 | 骨架与路由 | 3 | `src/components/AppShell.vue`<br>`src/router/index.js` |
| 2 | 状态与持久化 | 4 | `src/utils/storage.js`<br>`src/store/index.js`<br>`src/components/ResponsePanel.vue`<br>`src/store/plugins/persist.js` |
| 3 | 集合 CRUD | 2 | `src/views/CollectionsView.vue`<br>`src/store/modules/collections.js` |
| 4 | 请求编辑与表单 | 5 | `src/views/RequestDetailView.vue`<br>`src/components/AppInput.vue`<br>`src/components/KeyValueEditor.vue` |
| 5 | 发送与响应 | 3 | `src/mixins/requestRunner.js`<br>`src/components/ResponsePanel.vue`<br>`src/components/ToastHost.vue` |
| 6 | 历史与重放 | 3 | `src/views/HistoryView.vue`<br>`src/components/ResponsePanel.vue`<br>`src/store/modules/history.js` |
| 7 | 环境变量 | 7 | `src/store/modules/environments.js`<br>`src/views/EnvironmentsView.vue`<br>`src/components/AppPanel.vue`<br>`src/components/AppInput.vue` |
| 8 | 组件通信 | 7 | `src/components/AppButton.vue`<br>`src/components/AppShell.vue`<br>`src/views/DashboardView.vue`<br>`src/components/ToastHost.vue`<br>`src/components/AppPanel.vue`<br>`src/views/RequestDetailView.vue`<br>`src/components/EmptyState.vue` |
| 9 | 生命周期与清理 | 6 | `src/App.vue`<br>`src/mixins/requestRunner.js`<br>`src/views/CollectionDetailView.vue`<br>`src/views/DashboardView.vue`<br>`src/components/AppInput.vue`<br>`src/mixins/toastMixin.js` |
| 10 | 设置与数据 | 5 | `src/filters/format.js`<br>`src/views/SettingsGeneralView.vue`<br>`src/views/SettingsDataView.vue` |

总计：`@todo` 45 张，`@card` 34 张，覆盖 79/79。

## 阶段 1 · 骨架与路由

**目标**：搭起 Vite + Vue Router 3 的骨架：history 路由、`*` 404、标题与滚动、Shell 的子路由出口。

**涉及文件**：
- `src/main.js`
- `src/router/index.js`
- `src/components/AppShell.vue`

**本阶段 TODO 所在文件**：`src/components/AppShell.vue`、`src/router/index.js`

**输入输出（逐题）**

| 编号 | 卡片 | 位置 | 输入 → 输出 |
| --- | --- | --- | --- |
| `10.1.2` | v-bind 与 v-on | `src/components/AppShell.vue` | themeButtonProps / themeButtonEvents / environmentButtonProps / environmentButtonEvents 四个 computed → 两个按钮分别能跳转环境页、切换主题，并带 title/aria-label/data-theme 属性 |
| `10.2.3` | Vite 项目入口 | `src/router/index.js` | to/from、to.meta.title、to.name、下面已有的 routes 表 → document.title = `${meta.title} · Vue 2 API 调试台`；documentElement 的 data-route 属性；window.scrollTo(0, 0) |
| `5.1.2` | onMounted | `src/components/AppShell.vue` | 组件已挂载（DOM 可访问）、document.body → shellReady = true；body 上出现 data-app-shell="ready"；销毁时该属性被移除 |

**验收 checklist**
- [ ] `10.1.2` v-bind 与 v-on：点“环境变量”进入 /environments；点主题按钮后根节点 class 在 theme-dark / theme-light 间切换
- [ ] `10.2.3` Vite 项目入口：直接访问 /definitely-not-found 显示 404；进入 /collections 时标签页标题为「集合 · Vue 2 API 调试台」；从长列表进详情页后回到顶部
- [ ] `5.1.2` onMounted：任意页面检查 document.body.dataset.appShell === 'ready'；刷新/切页不重复叠加；控制台无报错

**手工验收入口**：首页 `/` 看标题与 shell；直接访问 `/definitely-not-found` 看 404。

**卡片编号**

`VUE3-10.1.2` v-bind 与 v-on（TODO）；`VUE3-10.2.3` Vite 项目入口（TODO）；`VUE3-5.1.2` onMounted（TODO）。

```bash
npm run dev -- --port 5178 --strictPort
npm run check:coverage
```

## 阶段 2 · 状态与持久化

**目标**：让 Vuex 成为唯一数据源：模块形状、持久化插件、只读快照，刷新后数据仍在。

**涉及文件**：
- `src/store/index.js`
- `src/store/plugins/persist.js`
- `src/utils/storage.js`
- `src/store/modules/*.js`

**本阶段 TODO 所在文件**：`src/utils/storage.js`、`src/store/index.js`、`src/components/ResponsePanel.vue`、`src/store/plugins/persist.js`

**输入输出（逐题）**

| 编号 | 卡片 | 位置 | 输入 → 输出 |
| --- | --- | --- | --- |
| `2.2.6` | shallowRef 与 shallowReactive 的边界 | `src/utils/storage.js` | 含四个模块空值的对象 → Object.isFrozen(FROZEN_EMPTY_SNAPSHOT) === true；尝试改属性在非严格模式静默失败 |
| `3.1.1` | computed 是什么 | `src/store/index.js` | state（根 state 为空，字段都在命名空间模块里）、getters、persisted 快照 → activeEnvironment、activeEnvironmentName、collectionCount、totalRequests、historyCount、settings |
| `3.1.2` | computed 的缓存 | `src/components/ResponsePanel.vue` | props.result（可能是 null，或 { body, ... }） → 字符串；result 为 null 时返回空串，body 不是 JSON 时原样返回 |
| `4.1.8` | watch 的 stop 与自动停止 | `src/store/plugins/persist.js` | mutation.type（形如 `collections/ADD_COLLECTION`）、store.state、prefix、modules 名单 → 每个模块一个键 `vue2-console:collections\|history\|environments\|settings`；函数返回值可取消订阅（Vuex 的 subscribe 返回 unsubscribe） |

**验收 checklist**
- [ ] `2.2.6` shallowRef 与 shallowReactive 的边界：控制台执行 Object.isFrozen(FROZEN_EMPTY_SNAPSHOT) 为 true；Vue devtools 里该对象没有 getter/setter
- [ ] `3.1.1` computed 是什么：顶栏显示当前环境名；仪表盘统计为 2 个集合 / 4 个请求 / 历史条数等于 history/all 长度；刷新后数值与持久化一致
- [ ] `3.1.2` computed 的缓存：响应面板展开 body 后显示两空格缩进；连续读取 this.prettyBody 两次只执行一次 prettyJson（可在方法里打计数验证）；result.body 变化后结果更新
- [ ] `4.1.8` watch 的 stop 与自动停止：切换环境后刷新页面激活环境仍是刚才那个；清空历史后刷新仍为空；调用 stopPersist() 后再改 state，localStorage 不再变化

**手工验收入口**：访问 `/collections` 或 `/settings/general` 后刷新，观察 localStorage 键 `vue2-console:*`。

**卡片编号**

`VUE3-2.2.6` shallowRef 与 shallowReactive 的边界（TODO）；`VUE3-3.1.1` computed 是什么（TODO）；`VUE3-3.1.2` computed 的缓存（TODO）；`VUE3-4.1.8` watch 的 stop 与自动停止（TODO）。

```bash
npm run dev -- --port 5178 --strictPort
npm run check:coverage
```

## 阶段 3 · 集合 CRUD

**目标**：集合的增删改查：列表页、详情页与 `collections` 模块打通，删除后回到列表。

**涉及文件**：
- `src/views/CollectionsView.vue`
- `src/store/modules/collections.js`

**本阶段 TODO 所在文件**：`src/views/CollectionsView.vue`、`src/store/modules/collections.js`

**输入输出（逐题）**

| 编号 | 卡片 | 位置 | 输入 → 输出 |
| --- | --- | --- | --- |
| `2.2.5` | reactive 整体替换为什么丢响应式 | `src/views/CollectionsView.vue` | collection（含 id、name、requests） → window.confirm 确认后 dispatch('collections/deleteCollection', id)；toast 提示“集合已删除” |
| `2.3.4` | 响应式丢失怎么排查 | `src/store/modules/collections.js` | { id, patch }（集合）与 { collectionId, requestId, patch }（请求），patch 里可能含原来不存在的字段 → UPDATE_COLLECTION / UPDATE_REQUEST 用“替换数组元素”的方式写回，而不是只 Object.assign 到旧对象上 |

**验收 checklist**
- [ ] `2.2.5` reactive 整体替换为什么丢响应式：点删除出现确认框且文案含请求数；确认后列表少一项、刷新后仍不存在；取消则列表不变
- [ ] `2.3.4` 响应式丢失怎么排查：在请求详情页把 name 改成「重命名测试」并保存，左侧列表与页头立即更新；给 patch 加一个新字段后模板能读到；删除后列表立即少一项

**手工验收入口**：访问 `/collections`：新建、编辑、删除集合，确认列表与详情同步。

**卡片编号**

`VUE3-2.2.5` reactive 整体替换为什么丢响应式（TODO）；`VUE3-2.3.4` 响应式丢失怎么排查（TODO）。

```bash
npm run dev -- --port 5178 --strictPort
npm run check:coverage
```

## 阶段 4 · 请求编辑与表单

**目标**：请求编辑表单：受控输入、`KeyValueEditor`、草稿与保存、离开路由前的确认。

**涉及文件**：
- `src/views/RequestDetailView.vue`
- `src/components/AppInput.vue`
- `src/components/KeyValueEditor.vue`

**本阶段 TODO 所在文件**：`src/views/RequestDetailView.vue`、`src/components/AppInput.vue`、`src/components/KeyValueEditor.vue`

**输入输出（逐题）**

| 编号 | 卡片 | 位置 | 输入 → 输出 |
| --- | --- | --- | --- |
| `4.1.1` | watch 是什么 | `src/views/RequestDetailView.vue` | this.$route.params.requestId 变化（同一路由记录、只换参数，created 不会重跑） → watch 回调里调用 this.loadDraft()；切换请求后表单内容随之更新 |
| `7.1.3` | defineProps 的类型声明 | `src/components/AppInput.vue` | 父级传 type="text\|password\|number\|search\|url\|email" → validator 返回布尔；不合法时 Vue 打印 “Invalid prop: custom validator check failed”，但仍按传入值渲染 |
| `7.1.4` | props 是只读的 | `src/components/KeyValueEditor.vue` | index 行号；patch 形如 { key } / { value } / { enabled } → 新数组 + 新行对象；父级 v-model 收到 @change(rows) 后替换自己的数组 |
| `7.2.2` | defineEmits 的写法 | `src/components/KeyValueEditor.vue` | rows（新的行数组，已由不可变更新生成） → 父级 v-model/@change 收到数组并替换自己的数据；组件内不直接改父级 prop |
| `7.4.4` | $refs 与 $parent 为什么不推荐 | `src/views/RequestDetailView.vue` | to/from/next；this.dirty（草稿与快照比较） → 无修改直接 next()；有修改且用户取消时 next(false)；确认离开时发一条 warning toast 再 next() |

**验收 checklist**
- [ ] `4.1.1` watch 是什么：从请求 A 进入请求 B，标题/方法/URL 变成 B 的；beforeDestroy 后 watcher 自动停止（无需手动）
- [ ] `7.1.3` defineProps 的类型声明：传 type="foo" 时控制台出现警告、输入框 type 仍为 foo；传合法值无警告
- [ ] `7.1.4` props 是只读的：编辑任意一行后父级原数组引用不变（父级打印 rows === nextRows 为 false）；控制台无 prop 修改警告
- [ ] `7.2.2` defineEmits 的写法：编辑一行后父级 headers 数组更新；在父级监听 @change 能打印到新数组；控制台无 prop 修改警告
- [ ] `7.4.4` $refs 与 $parent 为什么不推荐：改了 URL 不保存点“返回集合”，弹出确认框；点取消地址栏还是 /requests/...，草稿仍在；点确定才跳走

**手工验收入口**：访问 `/collections/demo/requests/demo`：编辑名称、Params/Headers、保存；输入脏数据后切换路由看确认框。

**卡片编号**

`VUE3-4.1.1` watch 是什么（TODO）；`VUE3-7.1.3` defineProps 的类型声明（TODO）；`VUE3-7.1.4` props 是只读的（TODO）；`VUE3-7.2.2` defineEmits 的写法（TODO）；`VUE3-7.4.4` $refs 与 $parent 为什么不推荐（TODO）。

```bash
npm run dev -- --port 5178 --strictPort
npm run check:coverage
```

## 阶段 5 · 发送与响应

**目标**：真正把请求发出去：fetch + AbortController + 超时 + 变量替换，并把结果交给响应面板。

**涉及文件**：
- `src/mixins/requestRunner.js`
- `src/components/ResponsePanel.vue`
- `src/components/ToastHost.vue`

**本阶段 TODO 所在文件**：`src/mixins/requestRunner.js`、`src/components/ResponsePanel.vue`、`src/components/ToastHost.vue`

**输入输出（逐题）**

| 编号 | 卡片 | 位置 | 输入 → 输出 |
| --- | --- | --- | --- |
| `4.2.3` | watchEffect 的清理函数 | `src/mixins/requestRunner.js` | payload(url、collectionBaseUrl、method、params、headers、body、bodyType、requestId、requestName、collectionId)、环境变量、settings.timeoutMs → { ok, status, statusText, durationMs, size, headers, body, error }，并 dispatch('history/record', { entry, limit }) |
| `5.1.3` | onUpdated | `src/components/ResponsePanel.vue` | this.$refs.bodyPre（渲染完成的 <pre>）、上一次高度 this.lastBodyHeight → 高度变化时写 this.bodyHeight / this.renderedAt；高度相同不赋值，避免更新循环 |
| `5.1.4` | onUnmounted 与清理 | `src/components/ToastHost.vue` | 组件即将销毁；this.timers 里存着每条 toast 的 setTimeout id → toastBus.$off('toast', this.pushToast)；Object.keys(this.timers) 逐个 clearTimeout 并清空 |

**验收 checklist**
- [ ] `4.2.3` watchEffect 的清理函数：httpbin GET /get 返回 200 且 statusText 为 OK；超时设为 1ms 时返回 ok:false、status:0，error 含“超时”；历史新增一条且重放可用
- [ ] `5.1.3` onUpdated：发送不同长度的响应后，面板底部显示的高度随之变化、渲染时间更新；控制台无 “You may have an infinite update loop”
- [ ] `5.1.4` onUnmounted 与清理：反复进入/离开页面后手动 emit 一条 toast，只出现一次；销毁后没有定时器再访问 this.toasts

**手工验收入口**：在请求详情页点“发送”，Network 面板看请求与响应；把超时设为 1ms 看失败提示。

**卡片编号**

`VUE3-4.2.3` watchEffect 的清理函数（TODO）；`VUE3-5.1.3` onUpdated（TODO）；`VUE3-5.1.4` onUnmounted 与清理（TODO）。

```bash
npm run dev -- --port 5178 --strictPort
npm run check:coverage
```

## 阶段 6 · 历史与重放

**目标**：请求历史：写入、截断、过滤、清空与重放，以及响应面板的 nextTick 测量。

**涉及文件**：
- `src/store/modules/history.js`
- `src/views/HistoryView.vue`
- `src/components/ResponsePanel.vue`

**本阶段 TODO 所在文件**：`src/views/HistoryView.vue`、`src/components/ResponsePanel.vue`、`src/store/modules/history.js`

**输入输出（逐题）**

| 编号 | 卡片 | 位置 | 输入 → 输出 |
| --- | --- | --- | --- |
| `3.1.3` | computed 与 method 的区别 | `src/views/HistoryView.vue` | this.count、this.successCount（来自 mapGetters） → 0–100 的整数百分比；count 为 0 时返回 0 |
| `6.1.5` | nextTick 是什么 | `src/components/ResponsePanel.vue` | props.result 变化；模板里 <pre ref="bodyPre"> → bodyPre.scrollTop === 0；不报 $refs.bodyPre 为 undefined |
| `9.1.3` | hooks 的清理责任 | `src/store/modules/history.js` | { entry, limit }、CLEAR 无参、REPLACE_STATE 的 entries（导入/重置） → entries 头部新增一条深拷贝；长度不超过 limit（非法值回落到 50）；CLEAR 后为 [] |

**验收 checklist**
- [ ] `3.1.3` computed 与 method 的区别：点“刷新”弹出的提示里百分比与页面 computed 一致；在方法里打日志可看到每次点击都执行，而 computed 只在 history 变化时重算
- [ ] `6.1.5` nextTick 是什么：切换两条不同的历史响应，body 滚动条都回到顶部；不加 $nextTick 直接读 scrollHeight 会拿到旧值（可临时对比）
- [ ] `9.1.3` hooks 的清理责任：连发 3 次请求，历史最上面 3 条与发送顺序相反；把 settings.historyLimit 改成 5 后再发，列表最多 5 条；点“清空”后立即为空且刷新仍为空

**手工验收入口**：访问 `/history`：发送几条请求后看列表、过滤、清空；点“重放”看结果提示。

**卡片编号**

`VUE3-3.1.3` computed 与 method 的区别（TODO）；`VUE3-6.1.5` nextTick 是什么（TODO）；`VUE3-9.1.3` hooks 的清理责任（TODO）。

```bash
npm run dev -- --port 5178 --strictPort
npm run check:coverage
```

## 阶段 7 · 环境变量

**目标**：环境变量：激活环境、变量替换、环境编辑表单，以及围绕表单的 props / `$attrs` / watch。

**涉及文件**：
- `src/views/EnvironmentsView.vue`
- `src/store/modules/environments.js`
- `src/components/AppInput.vue`
- `src/components/AppPanel.vue`

**本阶段 TODO 所在文件**：`src/store/modules/environments.js`、`src/views/EnvironmentsView.vue`、`src/components/AppPanel.vue`、`src/components/AppInput.vue`

**输入输出（逐题）**

| 编号 | 卡片 | 位置 | 输入 → 输出 |
| --- | --- | --- | --- |
| `3.1.5` | computed 的依赖追踪边界 | `src/store/modules/environments.js` | SET_ACTIVE 的 id、state.activeId、state.environments、variables 数组 → active 返回对应环境对象（不存在时 null）；activeLabel 形如「httpbin（2 个变量）」；SET_ACTIVE 同时同步每个环境的 active 镜像 |
| `4.1.2` | watch 的四种源 | `src/views/EnvironmentsView.vue` | this.all（所有环境数组）、this.editingId → this.stopIdsWatch 保存 unwatch；id 列表变化且当前编辑项不存在时调用 startCreate() |
| `4.1.5` | watch 的 deep | `src/views/EnvironmentsView.vue` | this.form.variables（数组，元素是 { key, value, enabled }），深层的 key/value 变化 → 任何一行被编辑后 this.errors 清空；watch 回调只清错误，不再改写变量（避免自我循环） |
| `7.1.1` | props 是什么 | `src/components/AppPanel.vue` | 父级 <AppPanel title="最近 50 条" desc="只保留 50 条" flush> → title/desc 为 String 默认 ''，flush 为 Boolean 默认 false；父级不传时同样稳定 |
| `7.1.5` | props 的默认值与必填 | `src/components/AppPanel.vue` | 父级 tone="default" \| "accent" \| "danger" \| 其他值 → 不传时 tone='default'；非法值保留原值但开发环境给出警告 |
| `7.3.3` | $attrs 是什么 | `src/components/AppInput.vue` | <AppInput v-model="form.name" data-test="name" maxlength="20" aria-label="名称"> → 真实 input 元素上出现这些属性；外层 label 不重复出现 |
| `7.3.4` | $attrs 为什么不是响应式 | `src/components/AppPanel.vue` | 父级 <AppPanel data-test="history" aria-label="历史面板" class="mt"> → data-*/aria-* 出现在根 section 上；class/style 仍自动合并；不产生多余的包裹节点 |

**验收 checklist**
- [ ] `3.1.5` computed 的依赖追踪边界：环境页点「启用」后顶栏环境名立刻变化；回到请求详情发送，URL 里的 {{BASE_URL}} 用新环境替换；导出数据里只有被激活的环境 active 为 true
- [ ] `4.1.2` watch 的四种源：编辑某个环境期间删除它，表单自动切到新建；在控制台看 watch 回调只触发一次；数组源若直接返回新数组会永远认为变化
- [ ] `4.1.5` watch 的 deep：留空 key 触发“变量名不能为空”后修改该行，错误提示立即消失；控制台改 form.variables[0].key 也能触发
- [ ] `7.1.1` props 是什么：title 显示在面板标题；desc 显示在标题下方；flush 为 true 时主体去掉内边距；传数组等错误类型有控制台警告
- [ ] `7.1.5` props 的默认值与必填：不传 tone 时根元素 class 为 tone-default；传 tone="x" 控制台出现 Vue warn；required 只警告不抛错
- [ ] `7.3.3` $attrs 是什么：审查元素能看到 input 上的 maxlength 与 data-test；输入框获得焦点时 autofocus 生效
- [ ] `7.3.4` $attrs 为什么不是响应式：审查元素能在 section 上看到 data-test 与 aria-label；把 $attrs 存进 data 后父级改属性不再同步

**手工验收入口**：访问 `/environments`：新建环境、改变量、设为激活；回到请求详情看 `{{baseUrl}}` 是否替换。

**卡片编号**

`VUE3-3.1.5` computed 的依赖追踪边界（TODO）；`VUE3-4.1.2` watch 的四种源（TODO）；`VUE3-4.1.5` watch 的 deep（TODO）；`VUE3-7.1.1` props 是什么（TODO）；`VUE3-7.1.5` props 的默认值与必填（TODO）；`VUE3-7.3.3` $attrs 是什么（TODO）；`VUE3-7.3.4` $attrs 为什么不是响应式（TODO）。

```bash
npm run dev -- --port 5178 --strictPort
npm run check:coverage
```

## 阶段 8 · 组件通信

**目标**：组件通信：props / `$emit`、provide/inject、事件总线、具名插槽与作用域插槽。

**涉及文件**：
- `src/components/AppShell.vue`
- `src/components/AppPanel.vue`
- `src/components/AppButton.vue`
- `src/components/EmptyState.vue`
- `src/mixins/toastMixin.js`

**本阶段 TODO 所在文件**：`src/components/AppButton.vue`、`src/components/AppShell.vue`、`src/views/DashboardView.vue`、`src/components/ToastHost.vue`、`src/components/AppPanel.vue`、`src/views/RequestDetailView.vue`、`src/components/EmptyState.vue`

**输入输出（逐题）**

| 编号 | 卡片 | 位置 | 输入 → 输出 |
| --- | --- | --- | --- |
| `7.2.1` | 自定义事件是什么 | `src/components/AppButton.vue` | 浏览器 click 事件；父级 <AppButton @pressed="save"> 监听 → handleClick 触发一次 this.$emit('pressed', event)；禁用/加载中时不发出 |
| `7.4.1` | provide/inject 的边界 | `src/components/AppShell.vue` | App.vue 的 provide() 返回值、inject 的 from 键名 → this.appMeta = { project, title, edition }；this.themeState 与根组件是同一个响应式对象 |
| `7.4.2` | provide 的值如何保持响应式 | `src/views/DashboardView.vue` | 祖先组件 App.vue 的 provide() 返回 { themeState: this.$store.state.settings } → this.themeState 指向同一对象；切换主题时“当前主题”文字实时更新 |
| `7.4.3` | mitt 事件总线 | `src/components/ToastHost.vue` | 任意地方 toastBus.$emit('toast', { message, type, duration }) → created 里 toastBus.$on('toast', this.pushToast)；必须传具名方法引用，退订才能匹配 |
| `8.1.2` | 具名插槽 | `src/components/AppPanel.vue` | 父级 <template #actions>…</template> 的内容 → <slot name="actions"></slot> 渲染在 .row 容器里；父级没传时不渲染空容器 |
| `8.1.3` | 作用域插槽 | `src/views/RequestDetailView.vue` | AppPanel 的 title 插槽向上暴露 { fallback, desc } → 标题显示“默认标题（草稿）”并带 desc；不传插槽时回落到默认标题 |
| `8.1.4` | $slots 判断插槽是否存在 | `src/components/EmptyState.vue` | 父级是否在 <EmptyState> 内写了默认插槽内容 → hasDefaultSlot 布尔值，模板根节点 class 出现 empty-with-slot |

**验收 checklist**
- [ ] `7.2.1` 自定义事件是什么：给按钮加 @pressed="handler"，点击后 handler 收到 event 且只执行一次；点击 disabled 按钮无事件
- [ ] `7.4.1` provide/inject 的边界：侧栏“注入的工程”显示 vue2-project-exercises；切换主题后 themeState.theme 同步变化，且不出现“不是同一个响应式对象”的告警
- [ ] `7.4.2` provide 的值如何保持响应式：仪表盘显示当前主题名；到设置页切换主题后返回仪表盘，文字已更新；若 provide 写成 { theme: this.theme } 值拷贝则不会更新
- [ ] `7.4.3` mitt 事件总线：在控制台执行 toastBus.$emit('toast',{message:'hi'}) 后页面出现提示；组件销毁再挂载不重复
- [ ] `8.1.2` 具名插槽：历史页、集合页头部的按钮出现在标题右侧；不传 actions 的面板右侧没有空白块
- [ ] `8.1.3` 作用域插槽：请求详情页“请求配置”标题带“（草稿）”后缀；把 <template #title> 删掉后显示普通标题、无控制台报错
- [ ] `8.1.4` $slots 判断插槽是否存在：不传插槽时显示 hint 文案、无 empty-with-slot；传了 <AppButton> 时插槽内容出现且多出底部内边距

**手工验收入口**：访问 `/collections`：点“重命名”看 AppPanel 的作用域插槽；切换主题看 provide/inject 与事件总线 toast。

**卡片编号**

`VUE3-7.2.1` 自定义事件是什么（TODO）；`VUE3-7.4.1` provide/inject 的边界（TODO）；`VUE3-7.4.2` provide 的值如何保持响应式（TODO）；`VUE3-7.4.3` mitt 事件总线（TODO）；`VUE3-8.1.2` 具名插槽（TODO）；`VUE3-8.1.3` 作用域插槽（TODO）；`VUE3-8.1.4` $slots 判断插槽是否存在（TODO）。

```bash
npm run dev -- --port 5178 --strictPort
npm run check:coverage
```

## 阶段 9 · 生命周期与清理

**目标**：生命周期与清理：定时器、`$nextTick`、模板 ref、watch 的建立与解除，避免切页后泄漏。

**涉及文件**：
- `src/App.vue`
- `src/views/CollectionDetailView.vue`
- `src/views/DashboardView.vue`
- `src/components/ToastHost.vue`
- `src/components/AppInput.vue`
- `src/mixins/requestRunner.js`
- `src/mixins/toastMixin.js`

**本阶段 TODO 所在文件**：`src/App.vue`、`src/mixins/requestRunner.js`、`src/views/CollectionDetailView.vue`、`src/views/DashboardView.vue`、`src/components/AppInput.vue`、`src/mixins/toastMixin.js`

**输入输出（逐题）**

| 编号 | 卡片 | 位置 | 输入 → 输出 |
| --- | --- | --- | --- |
| `5.1.1` | 生命周期钩子是什么 | `src/App.vue` | 应用启动；根实例依次经过 beforeCreate → created → beforeMount → mounted → created 里写入 this.sessionStartedAt（非响应式，只写一次）；不在 created 里发首屏请求 |
| `5.1.5` | 组合式生命周期与选项式的对应 | `src/mixins/requestRunner.js` | 组件即将销毁；this.activeController / this.activeTimer / this.sendingId → 调用 this.cancelRequest()（内部 abort + clearTimeout + 清 sendingId）；之后不再有 setData |
| `5.1.6` | 父子组件挂载顺序 | `src/views/CollectionDetailView.vue` | 本页作为父组件，内部包含 AppInput、RequestMethodBadge、AppButton 等子组件 → this.ready === true，模板显示“已挂载”状态；mounted 时子组件已挂载，可安全读取 $refs |
| `6.1.3` | 模板 ref 获取组件实例 | `src/views/DashboardView.vue` | 模板 `<AppPanel ref="recentPanel">`；子组件已挂载完成 → this.panelRefInfo 写入 “AppPanel 实例可用，内部列表 N 行”；ref 为空时给出提示字符串 |
| `6.1.4` | defineExpose 与组件封装边界 | `src/components/AppInput.vue` | 父级 `this.$refs.nameInput.focus()`；内部 `<input ref="input">` → this.$refs.input.focus() 生效；ref 缺失时安全返回 |
| `9.1.1` | 自定义 hooks 是什么 | `src/mixins/toastMixin.js` | notify(message, type, duration) → toastBus.$emit('toast', { id, message, type, duration })；空消息直接忽略 |

**验收 checklist**
- [ ] `5.1.1` 生命周期钩子是什么：仪表盘“会话信息”显示启动时间；在 created 打断点能看到 data/computed 已就绪、$el 仍为 undefined；mounted 里才有 $el
- [ ] `5.1.5` 组合式生命周期与选项式的对应：发送慢请求后立刻切走页面，控制台没有对已销毁实例赋值的警告；Network 里请求状态为 canceled
- [ ] `5.1.6` 父子组件挂载顺序：created 打印 $refs 为空、mounted 打印子组件实例存在；卸载时父 beforeDestroy 先于子 beforeDestroy
- [ ] `6.1.3` 模板 ref 获取组件实例：仪表盘“最近请求”面板下方的引用信息有行数；在 created 里读 $refs.recentPanel 是 undefined
- [ ] `6.1.4` defineExpose 与组件封装边界：集合详情“新建请求”后输入框自动聚焦；父级只调 focus()，控制台无 $refs 未定义报错
- [ ] `9.1.1` 自定义 hooks 是什么：任意视图中调用 this.notify('已保存') 后（ToastHost 实现订阅时）出现提示；空串不产生提示

**手工验收入口**：访问 `/dashboard`：点“检查面板引用”看 `$refs` 信息；反复切页后控制台确认没有定时器/监听器报错。

**卡片编号**

`VUE3-5.1.1` 生命周期钩子是什么（TODO）；`VUE3-5.1.5` 组合式生命周期与选项式的对应（TODO）；`VUE3-5.1.6` 父子组件挂载顺序（TODO）；`VUE3-6.1.3` 模板 ref 获取组件实例（TODO）；`VUE3-6.1.4` defineExpose 与组件封装边界（TODO）；`VUE3-9.1.1` 自定义 hooks 是什么（TODO）。

```bash
npm run dev -- --port 5178 --strictPort
npm run check:coverage
```

## 阶段 10 · 设置与数据

**目标**：设置与数据：主题、模板过滤器、导入导出与重置。

**涉及文件**：
- `src/views/SettingsGeneralView.vue`
- `src/views/SettingsDataView.vue`
- `src/filters/format.js`

**本阶段 TODO 所在文件**：`src/filters/format.js`、`src/views/SettingsGeneralView.vue`、`src/views/SettingsDataView.vue`

**输入输出（逐题）**

| 编号 | 卡片 | 位置 | 输入 → 输出 |
| --- | --- | --- | --- |
| `10.1.1` | 模板插值 | `src/filters/format.js` | 任意字符串（URL、标题）与可选最大长度 → 注册成功的全局过滤器 truncate；模板管道输出省略号截断文本 |
| `3.1.4` | 可写 computed 的 get 与 set | `src/views/SettingsGeneralView.vue` | 模板 v-model="timeoutModel"；用户输入的值（字符串） → get 返回 this.draft.timeoutMs；set 把原始字符串写回草稿，保存时再 Number() |
| `4.1.3` | watch 的 new 与 old | `src/views/SettingsGeneralView.vue` | 新值（含 timeoutMs/historyLimit 的对象）、旧值（可用来做撤销/脏检查） → this.draft 被拷贝为普通对象；this.errors 清空；不与 store 共享引用 |
| `4.1.4` | watch 的 immediate | `src/views/SettingsGeneralView.vue` | computed currentSettings（theme/density/timeoutMs/historyLimit） → this.stopSettingsWatch 保存 unwatch；回调 syncDraft 立即执行一次并把四个字段拷进 draft |
| `6.1.1` | 模板 ref 是什么 | `src/views/SettingsDataView.vue` | 模板 `<input ref="importFile" type="file" hidden>`；用户点击“导入 JSON” → this.$refs.importFile.click() 打开文件选择框；ref 不存在时安全返回 |

**验收 checklist**
- [ ] `10.1.1` 模板插值：仪表盘最近请求的 URL 超过 64 字符时显示 `…`；控制台没有 “Failed to resolve filter: truncate”；注册放在 new Vue 之前
- [ ] `3.1.4` 可写 computed 的 get 与 set：修改“超时”输入框后 settingsDirty 变 true；清空输入框草稿是空串并提示错误；控制台没有 “computed property was assigned but has no setter”
- [ ] `4.1.3` watch 的 new 与 old：保存设置后草稿与 store 一致；修改未保存时 settingsDirty 为 true；在回调里打印 oldValue 能看到上一次的值
- [ ] `4.1.4` watch 的 immediate：首次打开设置页，表单显示已保存的超时/保留条数，而不是 data 里的默认 10000/50；immediate 回调里 oldValue 为 undefined
- [ ] `6.1.1` 模板 ref 是什么：点“导入 JSON”弹出系统文件框；在 created 里打印 this.$refs.importFile 为 undefined，点击时能取到 DOM

**手工验收入口**：访问 `/settings/general` 改主题与超时；访问 `/settings/data` 导出、导入、重置。

**卡片编号**

`VUE3-10.1.1` 模板插值（TODO）；`VUE3-3.1.4` 可写 computed 的 get 与 set（TODO）；`VUE3-4.1.3` watch 的 new 与 old（TODO）；`VUE3-4.1.4` watch 的 immediate（TODO）；`VUE3-6.1.1` 模板 ref 是什么（TODO）。

```bash
npm run dev -- --port 5178 --strictPort
npm run check:coverage
```

## 贯穿全项目（未标阶段的只读卡片）

`VUE3-1.1.1` setup 是什么；`VUE3-1.1.2` setup 的执行时机；`VUE3-1.1.3` setup 里的 this 为什么是 undefined；`VUE3-1.1.4` setup 的返回值如何暴露给模板；`VUE3-1.2.1` script setup 是什么；`VUE3-1.2.2` script setup 与 setup 的区别；`VUE3-1.2.3` script setup 的组件名与 defineOptions；`VUE3-2.1.1` ref 是什么；`VUE3-2.1.2` ref 的 .value 规则；`VUE3-2.1.3` ref 在模板里自动解包；`VUE3-2.1.4` ref 放对象时内部发生什么；`VUE3-2.1.5` ref 在 reactive 里自动解包；`VUE3-2.2.1` reactive 是什么；`VUE3-2.2.2` reactive 只能接收对象；`VUE3-2.2.3` reactive 的深层代理；`VUE3-2.2.4` reactive 解构为什么丢响应式；`VUE3-2.3.1` ref 与 reactive 怎么选；`VUE3-2.3.2` toRef 是什么；`VUE3-2.3.3` toRefs 是什么；`VUE3-4.1.6` watch 监听对象属性；`VUE3-4.1.7` watch 的 flush 时机；`VUE3-4.2.1` watchEffect 是什么；`VUE3-4.2.2` watchEffect 与 watch 的区别；`VUE3-6.1.2` 模板 ref 获取 DOM；`VUE3-7.1.2` defineProps 的运行时声明；`VUE3-7.2.3` 事件名与 v-on 的大小写；`VUE3-7.3.1` v-model 在组件上展开成什么；`VUE3-7.3.2` 多个 v-model 与自定义 v-model 名；`VUE3-7.3.5` inheritAttrs 与 v-bind="$attrs"；`VUE3-8.1.1` 插槽是什么；`VUE3-9.1.2` hooks 的调用时机；`VUE3-9.1.4` hooks 与 mixin 的区别；`VUE3-10.2.1` 单文件组件的三块；`VUE3-10.2.2` scoped 样式。

这些卡片讲解入口、SFC 结构、scoped 样式等背景知识，不绑定单个阶段，建议在阶段 1 之前通读。
