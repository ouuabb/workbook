# 阶段 06-environments · 环境变量

> 练习版：用环境变量替换 URL 里的占位符，理解 Options Store 与可写 computed。

## 先读

- `src/stages/06-environments/environments.js`
- `src/stages/06-environments/EnvironmentsView.vue`
- `src/stages/02-workbench/HomeView.vue`（消费环境变量的地方）

## 本阶段文件导览

| 文件 | 角色 | 本阶段要做什么 |
| --- | --- | --- |
| `environments.js` | Options Store：`items`、`activeId`、`setVariable`、`addEnvironment` | **改 3 个 action TODO** |
| `EnvironmentsView.vue` | 环境切换、baseUrl 编辑、新增环境 | **改 2 处 TODO** |
| `../02-workbench/HomeView.vue` | `resolvedUrl` 使用 `activeEnvironment.variables` | 阶段 02 完成 |

## 关键知识点

- Options Store
- getters
- 可写 computed
- 跨组件共享

## 对应 zx 笔记

- [Vue 3 的 computed 是什么](https://cordis.234.wiki/notes/f8789082-9c03-4e60-a5cc-1e33f30816d1)
- [Vue 3 的 reactive 是什么](https://cordis.234.wiki/notes/cb772820-6e13-45c1-8717-e16ee464194c)
- [Pinia 官方文档：State](https://pinia.vuejs.org/core-concepts/state.html)

## 本阶段必须完成

- [ ] `setActive`：`some` 校验 id 存在再写 `this.activeId`，不存在静默忽略
- [ ] `setVariable`：找到环境才写 `variables[key]`，找不到静默返回
- [ ] `addEnvironment`：生成 `uid('env')`、push 进 `items`、自动选中新环境并 `return` 新对象
- [ ] `baseUrl` 可写 computed：getter 读 `active.value?.variables.baseUrl`，setter 调 `setVariable`
- [ ] `add()`：空名称给默认值，新增后清空输入并提示（`addEnvironment` 会自动选中新环境）
- [ ] 回工作台，确认 `{{baseUrl}}` 被替换（依赖阶段 02 的 `resolvedUrl`）

## 完成标准

- [ ] 切换环境后 baseUrl 输入框跟着变。
- [ ] 改 baseUrl 后工作台“实际请求”使用新值。
- [ ] 刷新后环境与变量还在（依赖阶段 08 的持久化插件）。
- [ ] 添加环境后下拉多一项，并自动选中新环境。
- [ ] setter 里没有直接改 `active.value.variables`，而是走 action。
- [ ] `addEnvironment` 返回新环境对象，`items.length` 加一且 `activeId` 指向新环境。

## 如何自测

1. 把 baseUrl 改成 `https://jsonplaceholder.typicode.com`，回工作台看实际请求。
2. 把 baseUrl 改空，确认页面不崩。
3. 新增“本地 Mock”，刷新后确认还在。
4. 故意只写 getter，观察只读 computed 警告，再补 setter。

完整任务边界见 `docs/stages.md`；不要把参考版直接复制进本项目。

## 知识卡片（会在后续文件重复出现）

> 重复不是复制粘贴错误，是复习。第一次没记住，就在下一个文件里再读一遍。

**ref 与 computed**

- 环境列表用 `ref` 保存；当前环境用 computed 从 id 找对象。
- 可写 computed 可以把“读取当前环境”和“切换当前环境”放在一起。

**响应式对象**

- reactive 适合保存一组会一起变化的字段；单个值优先 ref。
- 不要把 props 直接交给 v-model；通过 emit 或可写 computed 更新。

