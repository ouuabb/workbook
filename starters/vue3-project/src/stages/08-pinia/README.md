# 阶段 08-pinia · Pinia 专项：Store、插件与持久化

> 参考版：完成设置页、Pinia 持久化插件，并对照 Options API 的 $refs / $parent。

## 逐文件导读

| 文件 | 对应知识点 | 先读什么 | 验收什么 |
| --- | --- | --- | --- |
| `pinia.js` | Pinia 插件、`$subscribe`、`$patch`、持久化 | `readAll` / `writeAll` 的 try / catch，以及 `detached: true` | 改设置后刷新页面仍然生效；手动写坏 localStorage 不白屏 |
| `settings.js` | Options Store、action 里的范围校验 | `setTimeout()` 的两道夹取 | 输入 999 保存后变成 1000；输入 0 不变成 0 |
| `SettingsView.vue` | 嵌套路由外壳、`RouterLink` 生成地址 | 只读，看两个 `<RouterLink>` 和唯一的 `<RouterView>` | 打开 `/settings` 自动变成 `/settings/general` |
| `SettingsGeneralView.vue` | `storeToRefs`、`inject` 兜底、`v-model.number`、`$patch` | `inject('appSettings', null)` 与 `settings` 的关系 | 切换紧凑模式，响应区立刻变样式；点“恢复默认”两个值回初始 |
| `SettingsDataView.vue` | 跨 store 编排、`$patch` 批量修改 | `resetAll()` 里三个 store 的分工 | 重置后集合恢复为 JSONPlaceholder 示例，历史清空 |
| `OptionsApiLab.vue` | Options API `data` / `methods`、`$refs` | 模板在前、`export default` 在后的结构 | 点“聚焦”按钮，子组件按钮获得焦点 |
| `OptionsApiChild.vue` | `$parent`、Options API 模板 ref | `parentCount` 与 `notifyParent()` | 子组件能读到父计数，也能反向触发父组件方法 |

## 本阶段读法

1. 先读 `pinia.js`：持久化是“插件 + `$subscribe`”，不是 store 自己写 localStorage。
2. 再读 `settings.js`：理解“store 负责校验，组件负责展示”。
3. 然后读三个视图：`SettingsView`（外壳）→ `SettingsGeneralView`（单值编辑）→ `SettingsDataView`（跨 store 编排）。
4. 最后读 `OptionsApiLab` / `OptionsApiChild`：这是对照用的旧写法，新代码请用模板 ref + emit。
5. 验收时故意把 localStorage 里的 JSON 改坏，刷新应回落到默认值而不是白屏。

> 本阶段的全量索引在 [PINIA.md](./PINIA.md)：两种 Store、state/getters/actions、storeToRefs、$patch、$subscribe、插件、跨 store、持久化。README 只负责“怎么读”，概念和边界看索引。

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

- [ ] 补插件恢复与订阅
- [ ] 补设置页保存/重置
- [ ] 补数据清理与旧写法对照

## 验收

按上面的任务逐项运行，确认页面可操作、控制台无报错，再进入下一阶段。

本阶段代码都在本目录；入口文件 `src/main.js` 和样式 `src/styles.css` 保持根目录。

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

