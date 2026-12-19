# 验收单：state-flow

- 练习：`vuex/stages/06-components-flow/12-state-flow`
- 知识卡：VUEX-6.2 项目状态流
- 验收版本：1

## 必过项

- [B1] 页面初始显示请求总数 0，请求列表为空。
- [B2] 点击“新增请求（dispatch createRequest）”后请求总数加 1，列表顶部出现一条 `GET https://example.com/api/1` 格式且带时间的记录。
- [B3] 继续点击后每次总数递增，新记录追加到列表最前（最新一条在顶部），后续记录 URL 依次为 `https://example.com/api/2`、`https://example.com/api/3`。
- [C1] 只在 `src/store/modules/requests.js` 的 `createRequest` TODO 位置补全：生成 `id`（如 `'r-' + Date.now()`）和 `createdAt`（`Date.now()`），组装 `{ id, createdAt, method: payload.method || 'GET', url: payload.url || '' }`，调用 `commit('ADD_REQUEST', request)` 并 `return request`。不修改 `src/App.vue`、`src/utils/format.js`、getters、mutations、`src/store/index.js`，不引入额外依赖。

## 理解题

- [U1] 一次“新增请求”从组件到视图经过了哪些环节，为什么 action 不直接修改模块的 `state.requests`？
  - 关键点：组件 dispatch `requests/createRequest` → action 组装请求并 commit `ADD_REQUEST` → mutation 执行 `unshift` 修改模块 state → getter `all` 与 `total` 依据 state 更新 → 组件 getter 映射重新渲染；action 不直接改 state，保持 mutation 是唯一同步修改入口。
- [U2] 为什么新记录出现在列表最前，而不是追加在末尾？
  - 关键点：`ADD_REQUEST` 使用 `state.requests.unshift(request)`；getter `all` 直接返回 `state.requests`；模板按数组顺序渲染，因此新元素位于顶部。
- [U3] 为什么 `createRequest` 生成 `id` 和时间等字段放在 action 里，而不是放在 mutation 或组件里？
  - 关键点：组件负责收集用户输入并 dispatch；action 负责编排流程、补全请求对象并提交 mutation；mutation 只做同步写入；职责分离，且 action 可以 `return request` 供调用方使用。

## 不检查

- 页面布局、配色、字体、按钮、列表样式和具体时间格式。
- 练习没有要求的持久化、请求去重、真实网络请求、错误处理或额外依赖。
