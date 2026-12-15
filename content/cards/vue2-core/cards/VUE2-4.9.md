---
id: VUE2-4.9
title: $refs 与 $parent/$children
series: 4
project_refs:
  - starters/vue2-project/src/views/RequestDetailView.vue
  - starters/vue2-project/src/components/AppInput.vue
coverage_level: exercised
verification: 练习版 RequestDetailView.vue:371 的 @todo；保存后通过 $refs 调用子组件方法
---

# VUE2-4.9 $refs 与 $parent/$children

## 概念

- `ref="name"` 在原生元素上得到 DOM 节点，在组件上得到组件实例；通过 `this.$refs.name` 访问。
- `$refs` 不是响应式的，且只有在渲染完成后才有值；在 `mounted` 之前或 `v-if` 为假时为 `undefined`。
- `v-for` 中的同名 ref 会得到数组（不保证顺序与列表一致，Vue 2 不推荐依赖）。
- `$parent` / `$children` 可以访问父子实例，但耦合强、顺序不稳定；优先用 props/events/provide。

## 最小示例

```vue
<template>
  <div>
    <MyInput ref="urlInput" v-model="draftUrl" label="请求 URL" />
    <button @click="focusUrl">聚焦 URL</button>
    <button @click="save">保存</button>
  </div>
</template>

<script>
import MyInput from '@/components/MyInput.vue'

export default {
  name: 'RequestEditor',
  components: { MyInput },
  data() {
    return { draftUrl: '' }
  },
  methods: {
    focusUrl() {
      this.$nextTick(() => {
        const input = this.$refs.urlInput
        // 组件实例：调用其方法或访问 $el
        if (input) input.focus ? input.focus() : input.$el.focus()
      })
    },
    save() {
      const input = this.$refs.urlInput
      this.$emit('save', { url: this.draftUrl, valid: Boolean(input && input.$el) })
    }
  }
}
</script>
```

## 边界与常见错误

- 在 `created` 里访问 `$refs` 一定是 `undefined`；要等 `mounted` 或 `$nextTick`。
- `v-if` 切换后 ref 会变为 `undefined` 或重新创建，使用前要判空。
- 不要用 `$parent` 直接改父组件 data；这会让数据流不可追踪，且重构时容易断。
- `$children` 不保证顺序，也不响应式；需要遍历子组件时用插槽或显式注册。

## 项目落点

- `starters/vue2-project-exercises/src/views/RequestDetailView.vue:371` 的 7.4.4 练习：保存后通过 `$refs.responsePanel` 调用滚动到结果区。
- `starters/vue2-project/src/components/AppInput.vue` 暴露 `focus()` 方法供父组件通过 ref 调用。

## 自测

1. 为什么 `created` 里拿不到 `$refs`？
2. `v-if` 隐藏后 ref 还在吗？
3. 为什么推荐用 props/events 而不是 `$parent`？

## 官方文档

- [Vue 2 指南：处理边界情况（访问子组件实例或子元素）](https://v2.cn.vuejs.org/v2/guide/components-edge-cases.html#%E8%AE%BF%E9%97%AE%E5%AD%90%E7%BB%84%E4%BB%B6%E5%AE%9E%E4%BE%8B%E6%88%96%E5%AD%90%E5%85%83%E7%B4%A0)
- [Vue 2 API：ref](https://v2.cn.vuejs.org/v2/api/#ref)
