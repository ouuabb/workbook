---
id: VUE2-7.4
title: inject 的默认值、命名冲突与调试
series: 7
project_refs:
  - starters/vue2-project-exercises/src/components/AppShell.vue
  - starters/vue2-project/src/App.vue
coverage_level: exercised
verification: 练习版 AppShell.vue:143 用 inject 读取 appMeta 与 themeState，并处理祖先未提供时的默认值
---

# VUE2-7.4 inject 的默认值、命名冲突与调试

## 概念

- `inject` 的完整写法是 `{ 本地名: { from: '提供名', default: 值或工厂函数 } }`，简写为数组时本地名与提供名相同。
- 默认值只在「整条祖先链都没有提供该 key」时使用；祖先提供了 `undefined` 也算提供，不会回落到默认值。
- 多个祖先提供同名 key 时，**最近的祖先**覆盖更远的祖先。
- Vue 2.6+ 支持 `Symbol` 作为 provide/inject 的 key，适合组件库避免命名冲突。
- `inject` 在 `beforeCreate` 之后、`created` 之前完成解析；此时可以读注入值，但不要假设祖先的 `data` 已经初始化。

## 最小示例

```js
// App.vue：提供带命名空间的值
export default {
  provide() {
    return {
      'app:meta': { name: 'Vue2 Console', version: '2.0.0' },
      themeState: this.$store.state.settings
    }
  }
}
```

```js
// MyLayout.vue：改名 + 默认值
export default {
  inject: {
    appMeta: {
      from: 'app:meta',
      default: () => ({ name: 'unknown', version: '0.0.0' })
    },
    themeState: { default: null }
  },
  computed: {
    versionText() {
      return this.appMeta.name + ' v' + this.appMeta.version
    }
  }
}
```

## 边界与常见错误

- `default` 写成对象字面量会让所有组件共享同一个对象；对象/数组必须用工厂函数。
- `from` 写错不会报错，只会静默拿到默认值；把 `appMeta` 渲染成 `undefined` 时先检查 key 拼写。
- 注入的普通值不是响应式的；要响应式必须 provide 响应式对象本身（见 VUE2-7.2），或在 provide 里返回 `Vue.observable(...)`。
- 不要在后代里直接改注入对象；它和 props 一样属于「只读上下文」，修改应通过事件或 Vuex action。
- 调试时在 `created` 打印 `this.$options.inject` 只能看到声明，看不到实际来源；用 Vue Devtools 的 provide/inject 面板确认层级。

## 项目落点

- `starters/vue2-project-exercises/src/App.vue` 用 `provide()` 下发 `appMeta` 与 `themeState`。
- `starters/vue2-project-exercises/src/components/AppShell.vue:143` 的 `@todo VUE2-7.4`：补齐 `inject` 声明，侧边栏显示工程名与版本，并在祖先未提供时回落到默认对象。
- 同一份注入在 `DashboardView.vue`（主题）与 `RequestDetailView.vue`（覆盖主题）各被读取一次，可对比「最近祖先覆盖」。

## 自测

1. `inject: ['themeState']` 与 `inject: { themeState: { from: 'themeState' } }` 等价吗？
2. 祖先提供了 `null`，默认值会生效吗？
3. 为什么对象默认值必须写成 `() => ({})`？
4. 两个祖先都提供 `theme`，后代拿到哪一个？

## 官方文档

- [Vue 2 API：provide / inject](https://v2.cn.vuejs.org/v2/api/#provide-inject)
