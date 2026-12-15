---
id: VUE2-3.9
title: watch 的 immediate 与初始化时序
series: 3
project_refs:
  - starters/vue2-project/src/views/SettingsGeneralView.vue
  - starters/vue2-project/src/store/index.js
coverage_level: exercised
verification: 练习版 SettingsGeneralView.vue:296 的 @todo；刷新页面观察 immediate 回调先于 mounted
---

# VUE2-3.9 watch 的 immediate 与初始化时序

## 概念

- `immediate: true` 让 watcher 在创建时立刻以当前值执行一次 handler，`oldValue` 为 `undefined`。
- watcher 在 `initState` 阶段创建，早于 `created`，更早于 `mounted`；回调里不能依赖 DOM。
- 适合「路由参数首次进入也要加载」「本地设置首次也要同步」这类初始化逻辑。
- 与 `created` 二选一时：需要复用同一段「值变化」逻辑就用 immediate，否则在 `created` 里显式调用更直观。

## 最小示例

```js
export default {
  name: 'SettingsGeneral',
  data() {
    return { localTheme: 'light', loaded: false }
  },
  computed: {
    theme() {
      return this.$store.state.settings.theme
    }
  },
  watch: {
    theme: {
      handler(value) {
        this.localTheme = value
        // 首次执行时 DOM 尚未挂载，只做数据同步
        this.loaded = true
      },
      immediate: true
    }
  },
  mounted() {
    // 需要 DOM 的初始化放这里
    this.$nextTick(() => {
      this.$refs.themeSelect && this.$refs.themeSelect.focus()
    })
  }
}
```

## 边界与常见错误

- immediate 回调里的 `oldValue` 是 `undefined`，不要直接与 `newValue` 做差。
- 回调里访问 `this.$refs.xxx` 在首次执行时是 `undefined`，因为还没挂载。
- immediate 与 `created` 里做同一件事会导致重复请求；保留一处。
- Vue 2 的 immediate watcher 在 `beforeCreate` 之后、`created` 之前执行；依赖注入（provide/inject）此时已可用，但 DOM 不可用。

## 项目落点

- `starters/vue2-project-exercises/src/views/SettingsGeneralView.vue:296` 的 4.1.4 练习：immediate 监听 store 中的主题，首次进入也同步到本地表单。
- `starters/vue2-project/src/store/index.js` 在创建 store 时完成 state 初始化，保证 immediate 首次拿到的是最终初始值。

## 补充：immediate 的初始化时序与空值保护（VUE2-15.1 并入）

- `watch` 在 `initState` 阶段创建：先初始化 props/methods/data/computed，再创建 watchers；`immediate: true` 的回调在 watcher 创建时同步执行一次，位置在组件 `beforeCreate` 之后、`created` 之前（或最迟在 `created` 阶段视数据初始化顺序）。此时其他 data/computed 是否可用取决于字段初始化顺序，最稳妥的是把 immediate 回调用在“只有当前监听值就能工作”的逻辑上，不要依赖另一个未初始化的 data 或 `$refs`（此时还没有 DOM）。
- `immediate` 回调的 `oldVal` 固定为 `undefined`，`newVal` 是初始化后的当前值；要区分“首次”与“后续”，可把初始化值先赋给另一个字段或用 `if (oldVal === undefined)`（但后续真正把值变成 `undefined` 时也会命中，需谨慎）。
- immediate 在服务端渲染和客户端都会执行；若回调发请求，注意重复触发（immediate + 后续变更）和请求竞态，用序号/AbortController 或只在值变化时发送。immediate 回调内修改自身监听值可能引发再次触发，必须有终止条件。
- 与 `created` 中的手动调用相比，`immediate: true` 的统一好处是“首屏 + 变化”共用同一个回调，避免两处逻辑漂移；代价是初始化时机更早、可依赖的上下文更少。初始加载不依赖当前值时可放 `created`/`mounted`，需要与变化共用逻辑时用 `immediate`。
- 代码示例见 VUE2-3.6 的数组写法与 `currentSettings` 配置；项目 SettingsGeneralView.vue 用 `this.$watch('currentSettings', this.syncDraft, { deep: true, immediate: true })` 保证首次进入就同步草稿，并在 `beforeDestroy` 中调用返回的 `stop` 停止监听。

官方链接：[Vue 2 API：watch](https://v2.cn.vuejs.org/v2/api/#watch)、[Vue 2 API：vm.$watch](https://v2.cn.vuejs.org/v2/api/#vm-watch)。

## 自测

1. immediate 回调在哪个生命周期之前执行？
2. 首次执行时 `oldValue` 是什么？
3. 为什么 immediate 回调里不能聚焦 `$refs`？
