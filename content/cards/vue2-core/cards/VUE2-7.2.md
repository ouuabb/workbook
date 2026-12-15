---
id: VUE2-7.2
title: 让 provide 的值保持响应式
series: 7
project_refs:
  - starters/vue2-project/src/views/DashboardView.vue
  - starters/vue2-project/src/App.vue
coverage_level: exercised
verification: 练习版 DashboardView.vue:201 的 @todo；切换主题后深层组件注入值同步更新
---

# VUE2-7.2 让 provide 的值保持响应式

## 概念

- Vue 2 的 `provide` 本身不会把普通值变成响应式；它只是把对象引用传给后代。
- 若提供的是**响应式对象**（data、Vuex state、`Vue.observable` 对象），后代读取其属性仍会收集依赖。
- 若提供的是基本类型，祖先变化不会通知后代；需要包成对象/`Vue.observable` 或改用 Vuex。
- 提供函数 `provide() { return { ... } }` 只在初始化执行一次，不能靠它动态返回值。

## 最小示例

```js
// 祖先：用 Vue.observable 创建可响应的小 store
import Vue from 'vue'

const themeStore = Vue.observable({ theme: 'light', density: 'comfortable' })

export default {
  name: 'App',
  provide() {
    return {
      themeStore,
      setTheme: value => {
        themeStore.theme = value
      }
    }
  },
  created() {
    this.$watch(
      () => this.$store.state.settings.theme,
      value => {
        themeStore.theme = value
      },
      { immediate: true }
    )
  }
}
```

```js
// 后代
export default {
  inject: ['themeStore'],
  computed: {
    themeClass() {
      return `theme-${this.themeStore.theme}`
    }
  }
}
```

## 边界与常见错误

- `Vue.observable` 是 Vue 2.6+ 的 API；Vue 2.6+ 可用，老项目需降级为 `new Vue({ data })`。
- 直接 `provide() { return { theme: this.theme } }` 传的是快照，后续变化不会同步。
- 注入对象被后代直接修改会污染所有消费者；提供修改函数（setTheme）更可控。
- `Vue.observable` 对象不要放进 `data` 再返回，否则会被重复观察。

## 项目落点

- `starters/vue2-project-exercises/src/views/DashboardView.vue:201` 的 7.4.2 练习：用 `Vue.observable` 提供主题对象，工作台卡片 inject 后实时更新。
- `starters/vue2-project/src/App.vue` 把 Vuex 的 settings state 直接 provide，后代读取其属性保持响应式。

## 自测

1. 为什么 `provide() { return { theme: this.theme } }` 不响应？
2. `Vue.observable` 与 Vuex 的取舍是什么？
3. 后代直接改注入对象有什么风险？

## 官方文档

- [Vue 2 API：provide / inject](https://v2.cn.vuejs.org/v2/api/#provide-inject)
- [Vue 2 指南：深入响应式原理](https://v2.cn.vuejs.org/v2/guide/reactivity.html)
