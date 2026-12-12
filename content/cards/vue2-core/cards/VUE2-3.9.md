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

## 自测

1. immediate 回调在哪个生命周期之前执行？
2. 首次执行时 `oldValue` 是什么？
3. 为什么 immediate 回调里不能聚焦 `$refs`？
