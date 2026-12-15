---
id: VUE2-3.4
title: 可写 computed（getter/setter）
series: 3
project_refs:
  - starters/vue2-project/src/views/SettingsGeneralView.vue
  - starters/vue2-project/src/store/modules/settings.js
coverage_level: exercised
verification: 练习版 SettingsGeneralView.vue:263 的 @todo；修改表单后观察 Vuex mutation 被提交
---

# VUE2-3.4 可写 computed（getter/setter）

## 概念

- computed 可以写成对象：`{ get() {...}, set(value) {...} }`，从而支持 `v-model` 双向绑定。
- `get` 返回派生值；`set` 接收新值，通常转换为 mutation/action 调用，而不是直接改 state。
- 可写 computed 仍然是缓存值，getter 的依赖不变时不会因 setter 被调用而重算。
- 在 Vuex 严格模式下，setter 里直接改 state 会抛错，必须 `commit`。

## 最小示例

```vue
<template>
  <label>
    主题
    <select v-model="theme">
      <option value="light">浅色</option>
      <option value="dark">深色</option>
    </select>
  </label>
  <label>
    超时（毫秒）
    <input v-model.number="timeout" type="number" min="0" />
  </label>
</template>

<script>
import { mapState, mapMutations } from 'vuex'

export default {
  name: 'ThemeSettings',
  computed: {
    ...mapState('settings', ['theme', 'timeout']),
    theme: {
      get() {
        return this.$store.state.settings.theme
      },
      set(value) {
        this.$store.commit('settings/SET_THEME', value)
      }
    },
    timeout: {
      get() {
        return this.$store.state.settings.timeout
      },
      set(value) {
        this.$store.commit('settings/SET_TIMEOUT', Number(value) || 0)
      }
    }
  }
}
</script>
```

## 边界与常见错误

- get 与 set 必须成对出现；只写 getter 的对象形式仍然只读，写它会告警。
- setter 里不要 `this.theme = value` 递归调用自身，会无限循环。
- `v-model.number` 传进来仍可能是字符串（空输入），setter 里要自己归一化。
- 可写 computed 适合「一个值的桥接」；多个字段的联动表单更适合用本地 data + watch/提交函数。

## 项目落点

- `starters/vue2-project-exercises/src/views/SettingsGeneralView.vue:263` 的 3.1.4 练习：把主题下拉框改为可写 computed，提交 `settings/SET_THEME`。
- `starters/vue2-project/src/store/modules/settings.js` 定义 `SET_THEME`、`SET_TIMEOUT` 等 mutation。

## 自测

1. 可写 computed 的 setter 里为什么不能直接改 `this.$store.state`？
2. 写出一个把字符串数字转成 number 再提交的 setter。
3. 只写 getter 的 computed 被 `v-model` 绑定时会发生什么？

## 官方文档

- [Vue 2 指南：计算属性](https://v2.cn.vuejs.org/v2/guide/computed.html)
- [Vue 2 API：computed](https://v2.cn.vuejs.org/v2/api/#computed)
