---
id: VUE2-1.6
title: 事件处理与修饰符
series: 1
project_refs:
  - starters/vue2-project/src/components/AppButton.vue
  - starters/vue2-project/src/views/RequestDetailView.vue
coverage_level: referenced
verification: 阅读 AppButton 的 @click 与 RequestDetailView 的 @submit.prevent；对照 Vue 2「事件处理」
---

# VUE2-1.6 事件处理与修饰符

## 概念

- `v-on` 的值可以是方法名、内联语句或内联方法调用；方法名写法会自动传入原生事件对象。
- 事件修饰符：`.stop`、`.prevent`、`.capture`、`.self`、`.once`、`.passive`，可串联但顺序有意义。
- 按键修饰符：`.enter`、`.tab`、`.delete`、`.esc`、`.space`、`.up` 等；也可用 `.exact` 精确匹配。
- 自定义事件用 `$emit`，监听写在父组件的模板上；原生事件与组件事件同名时，`.native` 才能监听根元素原生事件。

## 最小示例

```vue
<template>
  <form @submit.prevent="submit">
    <input
      v-model="keyword"
      type="search"
      placeholder="搜索历史"
      @keyup.enter="submit"
      @keyup.esc="reset"
    />
    <button type="submit" :disabled="loading" @click.once="trackOnce">
      {{ loading ? '发送中…' : '发送' }}
    </button>
  </form>
</template>

<script>
export default {
  name: 'SearchBar',
  data() {
    return { keyword: '', loading: false }
  },
  methods: {
    submit() {
      if (this.loading) return
      this.$emit('search', this.keyword.trim())
    },
    reset() {
      this.keyword = ''
    },
    trackOnce() {
      this.$emit('track', 'search-submit')
    }
  }
}
</script>
```

## 边界与常见错误

- `.passive` 不能与 `.prevent` 同用，浏览器会忽略 `preventDefault`。
- 在组件上写 `@click` 监听的是组件 `$emit('click')`，不是根元素点击；要原生事件加 `.native`（Vue 2 专有）。
- `.once` 只生效一次，列表复用或组件重建后监听会重新安装。
- 修饰符顺序影响结果：`@click.prevent.self` 与 `@click.self.prevent` 不等价。

## 项目落点

- `starters/vue2-project/src/components/AppButton.vue` 用 `@click` 统一处理禁用态与 loading 态。
- `starters/vue2-project/src/views/RequestDetailView.vue` 的发送表单用 `@submit.prevent` 阻止页面刷新。

## 自测

1. `@click.native` 与 `@click` 在组件上的区别？
2. 为什么 `.passive` 和 `.prevent` 不能一起用？
3. 写出「只在按回车且输入非空时提交」的模板写法。

## 官方文档

- [Vue 2 指南：事件处理](https://v2.cn.vuejs.org/v2/guide/events.html)
