# 阶段 02-workbench · 请求工作台

> 练习版：完成“填写请求 → 发送 → 展示响应 → 保存到集合”的主流程。

## 先读

- `src/stages/02-workbench/HomeView.vue`
- `src/stages/02-workbench/useRequestRunner.js`
- `src/stages/02-workbench/ResponsePanel.vue`
- `src/stages/02-workbench/AppInput.vue`
- `src/stages/02-workbench/KeyValueEditor.vue`
- `src/stages/02-workbench/AppPanel.vue`
- `src/stages/02-workbench/format.js`

## 本阶段文件导览

| 文件 | 角色 | 本阶段要做什么 |
| --- | --- | --- |
| `HomeView.vue` | 工作台：草稿、发送、重放、保存 | **改 7 处 TODO** |
| `useRequestRunner.js` | fetch / 取消 / 超时 / 计时 / 卸载清理 | 读契约，不改 |
| `ResponsePanel.vue` | 响应区：状态码、耗时、JSON、错误 | 读，不改 |
| `AppInput.vue` | `v-model`、`$attrs`、`defineExpose` | 读，不改 |
| `KeyValueEditor.vue` | 数组行的增删 | 读，不改 |
| `AppPanel.vue` | 具名插槽 header/actions/footer | 读，不改 |
| `format.js` | `interpolate`、`appendQuery`、`toHeaderObject` | 直接调用 |

## 关键知识点

- ref / reactive
- toRefs
- computed
- watch / watchEffect
- 生命周期
- 模板 ref
- v-model / $attrs
- props / emits
- 具名插槽

## 对应 zx 笔记

- [Vue 3 的 ref 是什么](https://cordis.234.wiki/notes/9b581499-812c-413f-84e2-635201f7f6b1)
- [Vue 3 的 reactive 是什么](https://cordis.234.wiki/notes/cb772820-6e13-45c1-8717-e16ee464194c)
- [Vue 3 的 ref 与 reactive 对比](https://cordis.234.wiki/notes/db6a35d7-0c01-443e-ad68-97c82e3d2a40)
- [Vue 3 的 toRef 与 toRefs 是什么](https://cordis.234.wiki/notes/a94b9655-fe7d-4737-be14-504a49bb70ef)
- [Vue 3 的 computed 是什么](https://cordis.234.wiki/notes/f8789082-9c03-4e60-a5cc-1e33f30816d1)
- [Vue 3 的 watch 是什么](https://cordis.234.wiki/notes/332e6f29-a0d9-4ec8-95c2-9da024c088a6)
- [Vue 3 的 watchEffect 是什么](https://cordis.234.wiki/notes/7ae8aace-3f74-4e00-a06b-932ad694204d)
- [Vue 3 的生命周期钩子是什么](https://cordis.234.wiki/notes/86c236a4-790e-4090-97ec-557ff4115e35)
- [Vue 3 的 ref 如何获取 DOM 与组件实例](https://cordis.234.wiki/notes/ac92f87e-ef37-4a94-a8e5-fa564970bec6)
- [Vue 3 组件通信：props 与自定义事件](https://cordis.234.wiki/notes/c38a3444-1abd-46bb-87ec-62d874d605ef)
- [Vue 3 的 v-model 与 $attrs](https://cordis.234.wiki/notes/cc0df465-6f37-4bad-be4d-27530994060b)
- [Vue 3 的 slots 是什么](https://cordis.234.wiki/notes/b5297117-c826-4d75-87b0-548932c6d14b)

## 本阶段必须完成

- [ ] `resolvedUrl`：`interpolate` 替换环境变量 + `appendQuery` 拼接 Query
- [ ] `watchEffect`：按 method/url 设置 `document.title`
- [ ] `loadReplay(id)`：从历史找到记录并填回草稿，清掉 `replay` 参数
- [ ] `watch(() => route.query.replay)` 与 `onMounted`：首次进入也能重放，并聚焦 URL
- [ ] `submit()`：调用 `send`，只有成功时才写历史
- [ ] `saveRequest()`：保存到集合并跳到请求详情
- [ ] 用一个 `ref` 拿到 `AppInput` 实例并调用 `focus()`（模板 ref）

## 完成标准

- [ ] 默认 GET 返回 200，状态码、耗时、JSON 出现在右侧。
- [ ] “实际请求”行随环境变量和 Query 参数变化。
- [ ] 发送中按钮变“停止”；取消后显示“请求已取消，或超过设定时间。”
- [ ] 成功后历史多一条；重放能把草稿填回。
- [ ] 保存后跳到 `/collections/:collectionId/requests/:requestId`。
- [ ] 页面里没有另写 fetch/AbortController，`draft` 也没有被解构成普通值。

## 如何自测

1. 发默认 GET；再把 URL 改成 `{{baseUrl}}/posts/999999`，确认 404 也正常展示。
2. 在设置页把超时改为 1000，请求一个慢接口，观察取消文案。
3. 发送后去 `/history` 重放，确认 method/URL/参数/请求头都回来了。
4. 新建集合后保存请求，刷新详情页（需阶段 08 的插件）。

完整任务边界见 `docs/stages.md`；不要把参考版直接复制进本项目。

## 知识卡片（会在后续文件重复出现）

> 重复不是复制粘贴错误，是复习。第一次没记住，就在下一个文件里再读一遍。

**ref**

- `ref` 是 Vue 3 组合式 API 里最常用的响应式 API。它把值包成一个带 `.value` 的对象。
- 基本类型、对象、数组都可以用 `ref`；需要整体替换对象时，`ref` 尤其直接。
- 模板里会自动解包，所以写 `count`，不写 `count.value`；JavaScript 里仍然要写 `.value`。

**reactive**

- `reactive` 用于创建对象类型的响应式数据，返回的是 Proxy。
- 直接解构会得到普通值，响应式会丢失；需要解构时用 `toRefs`。
- 直接给 `reactive` 变量重新赋值，会断开模板和原对象的连接；要整体更新，用 `Object.assign`。

**toRefs**

- `toRefs` 把一个 reactive 对象的每个属性转成 ref。
- 解构后仍然连接原对象；模板自动解包，JavaScript 里要用 `.value`。

**computed**

- `computed` 是只读 ref，依赖变化才重新计算。
- getter 必须同步、无副作用；需要可写时再提供 get/set。

**watch / watchEffect**

- `watch` 默认懒执行，适合“某个值变了以后做一件明确的事”。
- 监听 ref 基本类型，看的是 `.value` 的变化；监听 reactive，默认是深度监听。
- `watchEffect` 会自动收集回调里用到的响应式依赖，适合“依赖变了就重新跑”的同步副作用。

**生命周期**

- `onMounted` 在组件挂载后执行，`onUnmounted` 在卸载时执行。
- 定时器、请求、事件监听器应在这里清理；异步回调里不能再注册生命周期钩子。

