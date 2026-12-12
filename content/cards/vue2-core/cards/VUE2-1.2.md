---
id: VUE2-1.2
title: v-bind 与 v-on 的属性/事件绑定
series: 1
project_refs:
  - starters/vue2-project/src/components/AppShell.vue
  - starters/vue2-project/src/components/AppButton.vue
coverage_level: exercised
verification: npm run check:coverage 校验该编号在练习版 AppShell.vue 的 @todo 位置；构建通过
---

# VUE2-1.2 v-bind 与 v-on 的属性/事件绑定

## 概念

- `v-bind:attr="expr"`（简写 `:attr`）把表达式结果绑定到 HTML 属性或组件 prop；布尔属性按真值增删。
- `v-on:event="handler"`（简写 `@event`）绑定事件监听；值可以是方法名、内联语句或内联调用。
- Vue 2 的 `v-bind` 对象语法 `v-bind="obj"` 会展开对象的所有键；`v-on="listeners"` 可一次绑多个监听。
- `.prop`、`.camel`、`.sync` 是 Vue 2 的属性绑定修饰符；`.sync` 是 Vue 2 的双向绑定语法糖，Vue 3 已移除。

## 最小示例

```vue
<template>
  <button
    class="btn"
    :disabled="loading"
    :title="`发送 ${method} 请求`"
    v-bind="buttonAttrs"
    @click="onSend"
    @keyup.enter="onSend"
  >
    {{ loading ? '发送中…' : '发送' }}
  </button>
</template>

<script>
export default {
  name: 'SendButton',
  props: {
    method: { type: String, default: 'GET' },
    loading: { type: Boolean, default: false }
  },
  data() {
    return { buttonAttrs: { 'data-role': 'send', type: 'button' } }
  },
  methods: {
    onSend() {
      if (this.loading) return
      this.$emit('send')
    }
  }
}
</script>
```

## 边界与常见错误

- 静态值不要加冒号：`:disabled="false"` 是绑定布尔假，`disabled="false"` 仍然禁用。
- 内联调用要显式传 `$event`：`@input="onInput"` 会自动收到事件，`@input="onInput($event, 'x')"` 才能追加参数。
- 组件上的 `v-bind="$attrs"` 依赖 `inheritAttrs: false` 才可控，见 VUE2-4.8。
- `.sync` 要求子组件 `this.$emit('update:xxx', value)`；Vue 2.3 以前没有该修饰符，别混用 Vue 3 的 `v-model:xxx`。

## 项目落点

- `starters/vue2-project-exercises/src/components/AppShell.vue` 的 10.1.2 练习：给侧边栏链接绑定 `:to`、`:class` 与点击事件。
- `starters/vue2-project/src/components/AppButton.vue` 用 `:disabled`、`@click` 实现按钮的加载态。

## 自测

1. `:disabled="false"` 和 `disabled="false"` 渲染结果有什么不同？
2. 事件处理函数既要事件对象又要额外参数，模板怎么写？
3. Vue 2 的 `.sync` 子组件需要发出什么事件？
