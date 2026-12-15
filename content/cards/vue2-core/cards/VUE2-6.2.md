---
id: VUE2-6.2
title: ref 获取组件实例
series: 6
project_refs:
  - starters/vue2-project/src/views/DashboardView.vue
  - starters/vue2-project/src/components/ResponsePanel.vue
coverage_level: exercised
verification: 练习版 DashboardView.vue:262 的 @todo；父组件通过 $refs 调用子组件 refresh 方法
---

# VUE2-6.2 ref 获取组件实例

## 概念

- 在组件标签上写 `ref="panel"`，`this.$refs.panel` 得到子组件实例，可访问其 data、computed、methods。
- 组件 ref 适合命令式调用：刷新、滚动、聚焦、播放动画；不适合日常数据传递。
- 子组件的方法/属性默认都暴露，没有 Vue 3 的 `expose` 限制；约定上只调用公开方法。
- 组件 ref 同样是渲染后才有值；动态组件切换后 ref 指向新实例。

## 最小示例

```vue
<template>
  <div>
    <ResultPanel ref="panel" :result="result" />
    <button @click="refreshResult">刷新结果</button>
  </div>
</template>

<script>
import ResultPanel from '@/components/ResultPanel.vue'

export default {
  name: 'Dashboard',
  components: { ResultPanel },
  data() {
    return { result: null }
  },
  methods: {
    async refreshResult() {
      const panel = this.$refs.panel
      if (panel && typeof panel.refresh === 'function') {
        await panel.refresh()
      }
    }
  }
}
</script>
```

```js
// ResultPanel.vue 暴露命令式方法
export default {
  name: 'ResultPanel',
  methods: {
    refresh() {
      this.$emit('refresh')
    },
    scrollToTop() {
      if (this.$refs.body) this.$refs.body.scrollTop = 0
    }
  }
}
```

## 边界与常见错误

- 不要通过 ref 直接改子组件 data；这会绕过 props/events，破坏单向数据流。
- 父组件 `mounted` 里子组件已挂载，但若子组件在 `v-if` 内，ref 仍可能为空。
- 动态组件 `<component :is>` 切换后，ref 指向当前活动实例，旧实例可能已销毁。
- 在 `v-for` 中给组件写 ref 会得到数组，且不保证与渲染顺序一致；需要稳定引用时用 id 映射。

## 项目落点

- `starters/vue2-project-exercises/src/views/DashboardView.vue:262` 的 6.1.3 练习：点击刷新时通过 `$refs.panel.refresh()` 触发子组件重新加载。
- `starters/vue2-project/src/components/ResponsePanel.vue` 暴露 `scrollToTop` 供父组件命令式调用。

## 自测

1. 组件 ref 与 DOM ref 分别得到什么？
2. 为什么不建议用 ref 改子组件 data？
3. `v-if` 包裹的组件 ref 何时可用？

## 官方文档

- [Vue 2 API：ref](https://v2.cn.vuejs.org/v2/api/#ref)
- [Vue 2 指南：处理边界情况（访问子组件实例或子元素）](https://v2.cn.vuejs.org/v2/guide/components-edge-cases.html#%E8%AE%BF%E9%97%AE%E5%AD%90%E7%BB%84%E4%BB%B6%E5%AE%9E%E4%BE%8B%E6%88%96%E5%AD%90%E5%85%83%E7%B4%A0)
