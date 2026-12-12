---
id: VUE2-4.5
title: 自定义事件与 $emit
series: 4
project_refs:
  - starters/vue2-project/src/components/AppButton.vue
  - starters/vue2-project/src/components/ToastHost.vue
coverage_level: exercised
verification: 练习版 AppButton.vue:138 的 @todo；点击按钮观察父组件收到 click 事件
---

# VUE2-4.5 自定义事件与 $emit

## 概念

- 子组件用 `this.$emit('event-name', payload)` 触发自定义事件；父组件用 `@event-name="handler"` 监听。
- 事件名是大小写敏感的字符串：`$emit('myEvent')` 必须用 `@myEvent` 监听；但 HTML 模板会把属性名转小写，所以推荐统一用 kebab-case（`$emit('my-event')` + `@my-event`）。
- `$emit` 返回 `this`，可链式；事件携带多个参数时，父组件 handler 按位置接收。
- 事件不会冒泡到祖父组件；需要跨层用事件总线（VUE2-7.3）或 Vuex。

## 最小示例

```vue
<!-- AppButton.vue -->
<template>
  <button :disabled="disabled || loading" @click="handleClick">
    <slot>{{ loading ? '处理中…' : '确定' }}</slot>
  </button>
</template>

<script>
export default {
  name: 'AppButton',
  props: {
    disabled: { type: Boolean, default: false },
    loading: { type: Boolean, default: false }
  },
  methods: {
    handleClick(event) {
      if (this.disabled || this.loading) return
      this.$emit('click', event)
      this.$emit('action', { source: 'AppButton', at: Date.now() })
    }
  }
}
</script>
```

```vue
<!-- 父组件 -->
<AppButton :loading="sending" @click="send" @action="track" />
```

## 边界与常见错误

- 组件上的 `@click` 默认监听 `$emit('click')`，不是原生点击；要原生事件加 `.native`。
- 事件名不要用大写开头或带空格；HTML 模板会转小写，SFC 模板虽保留但团队应统一 kebab-case。
- 父组件监听器名与 `$emit` 名不一致时不会报错，只是静默不触发。
- `$emit` 是同步的；父组件 handler 里的异步逻辑不会阻塞子组件。

## 项目落点

- `starters/vue2-project-exercises/src/components/AppButton.vue:138` 的 7.2.1 练习：实现点击前的禁用判断并 `$emit('click', event)`。
- `starters/vue2-project/src/components/ToastHost.vue` 接收 toast 事件并渲染提示队列。

## 自测

1. 组件上的 `@click` 与 `.native` 有什么区别？
2. `$emit('update:value', v)` 通常配合哪个修饰符？
3. 祖父组件能直接收到孙子组件的事件吗？
