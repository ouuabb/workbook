# 阶段 08-pinia · Pinia 专项：Store、插件与持久化

> 练习版：完成设置页、Pinia 持久化插件，并对照 Options API 的 $refs / $parent。

## 先读

- `src/stages/08-pinia/pinia.js`
- `src/stages/08-pinia/settings.js`
- `src/stages/08-pinia/SettingsView.vue`
- `src/stages/08-pinia/SettingsGeneralView.vue`
- `src/stages/08-pinia/SettingsDataView.vue`
- `src/stages/08-pinia/OptionsApiLab.vue`

## 本阶段文件导览

| 文件 | 角色 | 本阶段要做什么 |
| --- | --- | --- |
| `pinia.js` | `createPinia` + 持久化插件：`readAll`、`writeAll`、恢复、订阅 | **改 3 处 TODO** |
| `settings.js` | Options Store：`compact`、`timeout`、`toggleCompact`、`setTimeout`、`reset` | **改 3 个 action TODO** |
| `SettingsView.vue` | 设置外壳 + 嵌套 `RouterView` | 读 |
| `SettingsGeneralView.vue` | 通用设置、`$patch`、provide/inject | 读，不改 |
| `SettingsDataView.vue` | 重置集合/历史/设置 | 读，不改 |
| `OptionsApiLab.vue` / `OptionsApiChild.vue` | `$refs` / `$parent` 旧写法对照 | 读，不改 |

> 本阶段的全量索引在 [PINIA.md](./PINIA.md)：两种 Store、state/getters/actions、storeToRefs、$patch、$subscribe、插件、跨 store、持久化。README 只负责“做什么”，概念和边界看索引。

## 关键知识点

- Setup Store / Options Store
- state / getters / actions
- storeToRefs
- $patch
- $subscribe
- Pinia 插件
- 跨 store
- localStorage 持久化
- provide / inject
- $refs / $parent（对照）

## 对应 zx 笔记

- [Vue 3 的 setup 是什么](https://cordis.234.wiki/notes/dc9c6d0a-f1d0-4f5f-a661-d15f8636e9ae)
- [Vue 3 的 $refs、$parent 与 provide/inject](https://cordis.234.wiki/notes/ba9a2df2-7a05-4585-9688-a9ca7d2f97e0)
- [Vue 3 的 v-model 与 $attrs](https://cordis.234.wiki/notes/cc0df465-6f37-4bad-be4d-27530994060b)
- [Pinia 官方文档：Plugins](https://pinia.vuejs.org/core-concepts/plugins.html)

## 本阶段必须完成

- [ ] `toggleCompact`：只把 `this.compact` 取反
- [ ] `setTimeout`：`Number(value)` → `NaN` 回 10000 → clamp 到 1000–60000
- [ ] `reset`：用 `this.$patch({ compact: false, timeout: 10000 })` 一次恢复
- [ ] `readAll()`：解析 `localStorage['vue3-api-console-v1']`，失败返回 `{}`
- [ ] `writeAll(value)`：序列化写回，失败不抛异常
- [ ] `pinia.use`：先按 `store.$id` 恢复快照，再 `$subscribe(..., { detached: true })` 写回
- [ ] 写回前重新 `readAll()`，只覆盖当前 store 的键，保留其他 store 快照
- [ ] 验证 `settings.timeout` 的 clamp（1000–60000）与 `$patch` 重置
- [ ] 读 `OptionsApiLab` / `OptionsApiChild`，说出 `$refs`、`$parent` 的替代写法
- [ ] 读 `SettingsDataView`，确认重置前有 `confirm`，且一次跨三个 store

## 完成标准

- [ ] `/settings/general` 改超时或紧凑模式，刷新后保持。
- [ ] localStorage 只有 `vue3-api-console-v1` 一个键，内部按 `collections` / `history` / `environments` / `settings` 分组。
- [ ] 把该键改成非法 JSON 后刷新，应用仍能启动并回默认值。
- [ ] 删除集合、发请求、重放之后刷新，三份数据都还在。
- [ ] `/settings` 重定向到 `/settings/general`；子页只切换内容区。
- [ ] 能解释 `$patch`、`$subscribe`、`detached: true`、深拷贝各自的作用。
- [ ] 三个 action 的边界正确：500→1000、999999→60000、abc→10000；`reset` 一次恢复两个默认值。
- [ ] 能说出 `$refs` / `$parent` 为什么在新代码里不推荐。

## 如何自测

1. 改设置 → 刷新 → 值还在；清空 localStorage → 刷新 → 回默认。
2. DevTools → Application → Local Storage，检查键名与 JSON 结构。
3. 手动把值改成 `{oops`，刷新，确认不白屏。
4. 发请求、建集合、清历史，刷新后逐一核对。
5. 在数据页点“重置本地数据”，取消一次、确定一次。

完整任务边界见 `docs/stages.md`；不要把参考版直接复制进本项目。

## 知识卡片（会在后续文件重复出现）

> 重复不是复制粘贴错误，是复习。第一次没记住，就在下一个文件里再读一遍。

**props / emits**

- props 是父组件传给子组件的数据，子组件只读。
- 子组件要改数据时，emit 一个事件让父组件改；这就是单向数据流。

**v-model / $attrs**

- `v-model` 在组件上默认展开成 `modelValue` 和 `update:modelValue`。
- `inheritAttrs: false` 关闭自动透传，再手动 `v-bind="$attrs"` 把 placeholder、aria-label 等交给内部 input。

**provide / inject**

- 祖先组件 provide 一个依赖，后代组件 inject 读取；中间层不用逐层传 props。
- 注入的可以是响应式对象；解构前要保留响应式。

**slots**

- 默认插槽放主要内容；具名插槽放 header、actions、footer；作用域插槽把子组件数据交给父组件渲染。
- 插槽内容由父组件提供，子组件只决定位置。

**$refs / $parent**

- Options API 用 `this.$refs` 访问模板 ref；用 `this.$parent` 访问父组件实例。
- 组合式 API 优先用模板 ref 和 provide/inject；这两种写法要能读懂旧代码。

