# 阶段 08-settings · 设置与状态持久化

> 参考版：完成设置页、Pinia 持久化插件，并对照 Options API 的 $refs / $parent。

## 先读

- `pinia.js`
- `settings.js`
- `SettingsView.vue`
- `SettingsGeneralView.vue`
- `OptionsApiLab.vue`

## 关键知识点

- Options Store
- $patch
- $subscribe
- 插件
- provide / inject
- $refs / $parent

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

