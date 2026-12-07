# 阶段 02-workbench · 请求工作台

> 参考版：完成“填写请求 → 发送 → 展示响应 → 保存到集合”的主流程。

## 逐文件导读

| 文件 | 对应知识点 | 先读什么 | 验收什么 |
| --- | --- | --- | --- |
| `format.js` | 纯函数、工具与业务分离 | 7 个函数各自的“输入 → 输出” | 能说出 `{{baseUrl}}` 缺失时为什么不报错、而是保留原样 |
| `AppInput.vue` | `v-model`、可写 `computed`、`$attrs`、模板 ref、`defineExpose` | `computed({ get, set })` 与 `inheritAttrs: false` | 首屏 URL 输入框自动聚焦；`@keyup.enter` 能发送（它靠 `$attrs` 透传） |
| `KeyValueEditor.vue` | props / emits、单向数据流、`v-model:rows` 语法糖 | `update()` 里“生成新数组再 emit” | 增删行、改 key 后点发送，URL 上出现 `?a=1` |
| `AppPanel.vue` | 具名插槽、默认插槽、`$slots` 判断 | 三个 `<slot>` 的位置 | 能说清 header / 默认 / footer 分别由谁提供内容 |
| `ResponsePanel.vue` | props、`inject` 兜底、`computed` 派生 | 三态判断的先后顺序 | 请求中 / 失败 / 成功三种状态都显示正确，且紧凑模式能切换 |
| `useRequestRunner.js` | composable、`AbortController`、生命周期清理 | `send()` 的 try / catch / finally | 点“停止”后请求真的中断；离开页面不报错 |
| `HomeView.vue` | `ref` / `reactive` / `toRefs`、`computed`、`watch` / `watchEffect`、模板 ref | 先看数据流图，再看 `submit()` | 能指出 `draft` 的哪一部分进了 URL、哪一部分进了历史 |

## 本阶段读法

1. 先读 `AppInput.vue` 和 `KeyValueEditor.vue`：它们是“叶子组件”，理解 props / emits 怎么闭环。
2. 再读 `AppPanel.vue` → `ResponsePanel.vue`：看插槽和展示组件如何拼起来。
3. 然后读 `useRequestRunner.js`：唯一的副作用集中地，理解取消与清理。
4. 最后读 `HomeView.vue`：它把前面所有东西串成一条主流程（这也是为什么它最长）。
5. 卡住时先回到 `format.js`：URL 怎么拼、占位符怎么换，都在那里。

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

- [ ] 补完请求草稿与字段绑定
- [ ] 实现发送、取消与耗时
- [ ] 实现响应展示与保存入口

## 验收

按上面的任务逐项运行，确认页面可操作、控制台无报错，再进入下一阶段。

本阶段代码都在本目录；入口文件 `src/main.js` 和样式 `src/styles.css` 保持根目录。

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

