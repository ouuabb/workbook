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

## 自测

1. `keep-alive` 的 `include` 按什么匹配？
2. 被缓存组件切走时会触发哪个钩子？销毁钩子呢？
3. 动态组件切换后旧组件的未完成请求怎么办？
