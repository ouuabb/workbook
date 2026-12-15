---
id: VUE2-8.4
title: 动态组件与 keep-alive
series: 8
project_refs:
  - starters/vue2-project/src/views/SettingsView.vue
  - starters/vue2-project/src/router/index.js
coverage_level: referenced
verification: 切换设置页 tab，观察组件是否被缓存（activated/deactivated 日志）
---

# VUE2-8.4 动态组件与 keep-alive

## 概念

- `<component :is="currentView">` 按变量切换组件；`is` 可以是组件名、组件选项对象或异步组件。
- `<keep-alive>` 包裹动态组件时缓存实例，切换回来保留状态；被缓存组件多出 `activated`/`deactivated`。
- `include`/`exclude` 按组件 `name` 过滤缓存；`max` 限制缓存数量（2.5+）。
- 动态组件切换默认销毁旧实例；需要保留表单/滚动位置时才用 keep-alive。

## 最小示例

```vue
<template>
  <div>
    <nav>
      <button
        v-for="tab in tabs"
        :key="tab.name"
        :class="{ active: current === tab.name }"
        @click="current = tab.name"
      >
        {{ tab.label }}
      </button>
    </nav>
    <keep-alive :include="['GeneralSettings', 'DataSettings']">
      <component :is="currentComponent" :settings="settings" @save="save" />
    </keep-alive>
  </div>
</template>

<script>
import GeneralSettings from './GeneralSettings.vue'
import DataSettings from './DataSettings.vue'

export default {
  name: 'SettingsView',
  components: { GeneralSettings, DataSettings },
  data() {
    return { current: 'GeneralSettings', settings: {} }
  },
  computed: {
    tabs() {
      return [
        { name: 'GeneralSettings', label: '通用' },
        { name: 'DataSettings', label: '数据' }
      ]
    },
    currentComponent() {
      return this.current
    }
  },
  methods: {
    save(payload) {
      this.$emit('save', payload)
    }
  }
}
</script>
```

## 边界与常见错误

- `include` 匹配的是组件的 `name` 选项，不是注册名；匿名组件不会被缓存。
- keep-alive 缓存的组件不会触发 `beforeDestroy`，清理逻辑要放到 `deactivated`。
- 动态组件切换时 props 会传给新组件，旧组件的异步请求可能仍在跑，需要 abort（VUE2-5.5）。
- `<component :is>` 传字符串时，组件必须在当前组件注册过；否则渲染为原生未知标签。

## 项目落点

- `starters/vue2-project/src/views/SettingsView.vue` 用动态组件在「通用/数据」两个设置页间切换。
- `starters/vue2-project/src/router/index.js` 的设置子路由也可用 `<router-view>` + keep-alive 实现同样效果。

## 补充：异步组件与函数式组件（VUE2-15.6 并入）

- 异步组件（工厂函数）：`components: { Detail: () => import('@/views/DetailView.vue') }`，Vue 2 只在该组件需要渲染时调用工厂函数，加载完成后渲染；也可写成 `resolve => require(['./Detail.vue'], resolve)`（CommonJS/AMD 风格）。工厂函数返回 Promise（2.0+ 支持）或调用 `resolve(component)`；加载失败没有内置重试，需在业务层处理（路由懒加载失败通常配合 `router.onError` 或刷新提示）。
- 高级异步组件（2.3+）：工厂函数返回对象，支持 `component`（Promise 解析组件）、`loading`（加载中组件）、`error`（失败组件）、`delay`（默认 200ms，超过才显示 loading）、`timeout`（默认无限，超时显示 error 并放弃等待）、`loading`/`error` 本身也可以是异步组件；配合 `:is` 动态组件或路由 `component: () => ({ component: import(...), loading: Loading, error: ErrorView, delay: 200, timeout: 3000 })`。`timeout` 超时后请求结果会被丢弃，组件不再渲染，需要重试要用新 key 重新触发工厂。
- 异步组件与 `keep-alive`：被缓存后不会重复加载；`<keep-alive>` 需要组件有 `name` 才能被 `include`/`exclude` 匹配。异步加载期间父组件已经渲染，占位用 loading 组件或 `v-if` 控制；异步组件不能用在需要同步访问子组件实例的地方（如立即 `$refs.child.method()`），要等加载完成事件或 nextTick。
- 函数式组件：`functional: true` 的组件没有实例（无 `this`、无 data/computed/生命周期钩子），只接收 `context` 作为 render 函数的第二个参数：`render(h, context)`。`context` 字段：`props`（已校验的 props）、`children`（子 VNode 数组）、`slots()`（返回插槽 VNode 对象，函数调用）、`scopedSlots`（插槽函数对象）、`data`（VNode 数据，含 `attrs`/`on` 等）、`parent`（父组件实例）、`listeners`（父级监听，2.7 中为 `data.on` 对象）、`injections`（provide/inject 结果）。没有 `this.$emit`，需要通过 `data.on` 触发父监听或传函数 prop。
- 函数式组件的边界：适合纯展示、无状态、需要轻量渲染的包装组件（如按钮渲染器、图标）；props 仍需声明并参与校验，`functional: true` 不会让 props 失效。没有生命周期意味着不能在里面发请求/定时器；没有状态意味着不能用 `v-model` 绑内部 data（但可透传 value/input）；模板写法 `functional: true` + `<template functional>` 在 2.6+ 也可用，但 render 函数更常见。Vue 3 中函数式组件改为普通函数 `(props, context) => VNode`，不再有 `functional: true` 选项。
- 本项目边界：路由懒加载使用 `() => import('@/views/...')`（`starters/vue2-project/src/router/index.js`）；项目暂无 `functional: true` 组件与高级异步组件 loading/error 配置，新增时按本节写法并确认 Vue 2 语法（不要把 Vue 3 的 `defineAsyncComponent` 混入）。

官方链接：[Vue 2 指南：异步组件](https://v2.cn.vuejs.org/v2/guide/components-dynamic-async.html#%E5%BC%82%E6%AD%A5%E7%BB%84%E4%BB%B6)、[Vue 2 指南：函数式组件](https://v2.cn.vuejs.org/v2/guide/render-function.html#%E5%87%BD%E6%95%B0%E5%BC%8F%E7%BB%84%E4%BB%B6)、[Vue 2 API：components](https://v2.cn.vuejs.org/v2/api/#components)。

## 自测

1. `keep-alive` 的 `include` 按什么匹配？
2. 被缓存组件切走时会触发哪个钩子？销毁钩子呢？
3. 动态组件切换后旧组件的未完成请求怎么办？
