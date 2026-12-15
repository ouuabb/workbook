---
id: VUE2-7.1
title: provide / inject 跨层注入
series: 7
project_refs:
  - starters/vue2-project/src/App.vue
  - starters/vue2-project/src/components/AppShell.vue
coverage_level: exercised
verification: 练习版 AppShell.vue:143 的 @todo；深层子组件 inject 到 App 提供的主题配置
---

# VUE2-7.1 provide / inject 跨层注入

## 概念

- 祖先组件用 `provide` 提供值，任意深度的后代用 `inject` 注入，跳过中间层 props。
- Vue 2 的 `provide` 是对象或返回对象的函数；`inject` 可以是字符串数组或 `{ key: { from, default } }`。
- 注入的值不是响应式的（除非提供的是响应式对象本身，见 VUE2-7.2）。
- 适合主题、i18n、表单上下文、路由库等「组件库级」配置；业务数据优先 Vuex。

## 最小示例

```js
// 祖先：App.vue
export default {
  name: 'App',
  provide() {
    return {
      appMeta: {
        name: 'Vue2 Console',
        version: '2.0.0'
      },
      themeState: this.$store.state.settings
    }
  }
}
```

```js
// 后代：SettingsGeneralView.vue
export default {
  name: 'SettingsGeneralView',
  inject: {
    appMeta: { default: () => ({ name: 'unknown' }) },
    themeState: { default: null }
  },
  computed: {
    appName() {
      return this.appMeta.name
    },
    theme() {
      return this.themeState ? this.themeState.theme : 'light'
    }
  }
}
```

## 边界与常见错误

- `inject` 的默认值对对象也要用工厂函数，否则多个组件共享同一引用。
- provide 发生在 `beforeCreate` 之后、`created` 之前？——实际上 `provide` 在 `initInjections` 之后、`initState` 之前解析，注入方不要假设祖先的 data 已初始化。
- 注入名冲突时最近祖先覆盖更远祖先；调试时用 `vue-devtools` 查看注入链。
- 不要用 inject 传「会频繁变化的表单值」；它不自动响应，容易读到旧值。

## 项目落点

- `starters/vue2-project-exercises/src/components/AppShell.vue:143` 的 7.4.1 练习：在 App 中 provide 应用元信息，侧边栏 inject 后渲染版本号。
- `starters/vue2-project/src/App.vue` 提供 `appMeta` 与 `themeState` 两个注入。

## 自测

1. provide/inject 能跨多少层？
2. 注入的普通对象是响应式的吗？
3. inject 的默认值为什么也要用工厂函数？

## 官方文档

- [Vue 2 API：provide / inject](https://v2.cn.vuejs.org/v2/api/#provide-inject)
