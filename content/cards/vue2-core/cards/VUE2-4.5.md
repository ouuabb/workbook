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
<!-- MyButton.vue -->
<template>
  <button :disabled="disabled || loading" @click="handleClick">
    <slot>{{ loading ? '处理中…' : '确定' }}</slot>
  </button>
</template>

<script>
export default {
  name: 'MyButton',
  props: {
    disabled: { type: Boolean, default: false },
    loading: { type: Boolean, default: false }
  },
  methods: {
    handleClick(event) {
      if (this.disabled || this.loading) return
      this.$emit('click', event)
      this.$emit('action', { source: 'MyButton', at: Date.now() })
    }
  }
}
</script>
```

```vue
<!-- 父组件 -->
<MyButton :loading="sending" @click="send" @action="track" />
```

## 边界与常见错误

- 组件上的 `@click` 默认监听 `$emit('click')`，不是原生点击；要原生事件加 `.native`。
- 事件名不要用大写开头或带空格；HTML 模板会转小写，SFC 模板虽保留但团队应统一 kebab-case。
- 父组件监听器名与 `$emit` 名不一致时不会报错，只是静默不触发。
- `$emit` 是同步的；父组件 handler 里的异步逻辑不会阻塞子组件。

## 项目落点

- `starters/vue2-project-exercises/src/components/AppButton.vue:138` 的 7.2.1 练习：实现点击前的禁用判断并 `$emit('click', event)`。
- `starters/vue2-project/src/components/ToastHost.vue` 接收 toast 事件并渲染提示队列。

## 补充：.sync、.native、事件名与 $listeners（VUE2-15.4 并入）

- `.sync`（2.3+，2.4 起无需刻意规避）：`<Child :count.sync="total" />` 会被展开为 `:count="total" @update:count="total = $event"`。子组件通过 `this.$emit('update:count', next)` 回传新值，父组件绑定的表达式必须可赋值（`total = $event` 必须合法）。一个组件可写多个 `.sync`，`v-bind.sync="obj"` 会把对象里的每个键展开为 `:key.sync`；`.sync` 不是真正双向绑定，不要用它来规避单向数据流（见 VUE2-4.1），复杂交互仍优先显式 `@change` 事件。
- `.native`：`<Child @click.native="onRootClick" />` 监听的是**子组件根元素上的原生 DOM 事件**，不是组件的自定义事件；子组件有多根节点（Vue 2 只允许单根）时不会透传，`.native` 也拿不到子组件内部非根元素的事件。子组件不要把 `.native` 当作对外事件 API，对外仍应 `$emit` 自定义事件。
- Vue 2 的自定义事件名**不会自动转换大小写**：`this.$emit('update:title', v)` 与父模板 `@update:title` 必须完全一致；在 in-DOM 模板（HTML 中的 `<div id="app">`）里，HTML 属性名会被小写化，`@myEvent` 会变成 `@myevent`，因此事件名推荐始终使用 kebab-case（`my-event`），而不要用 camelCase 或依赖自动转换。v-on 的事件名是原样比较，不存在 React 式的大小写映射。
- `$emit(eventName, [...args])`：第一个参数是事件名，后续参数会按顺序传给父监听器；父监听器内联调用时用 `$event` 接收**第一个**参数，多个参数用 `@my-event="(a, b) => ..."` 或 `@my-event="handler"`（方法自动按位置接收全部参数）。`$emit` 返回实例本身（可链式），不会冒泡到父组件的原生 DOM，也不会触发父组件的同名 `$on` 监听（自定义事件只触发组件自身实例的事件系统）。
- 自定义事件 vs 原生事件：`@click` 在组件标签上默认监听**组件 $emit('click')** 的自定义事件（Vue 2 中组件不会自动把根元素 click 当自定义事件转发），想监听根元素原生点击要写 `@click.native`；在普通 DOM 元素上 `@click` 就是原生监听。给原生元素 `$emit` 不可用（没有这个实例方法），给组件 `$emit('click')` 才会触发组件上的 `@click`。
- `$listeners`：组件实例上的对象，包含父作用域传入的**不含 `.native` 修饰符**的所有监听器（`{ change: fn, 'update:count': fn }`），会随父重新渲染保持响应式；`v-on="$listeners"` 可把监听器透传到内部元素/子组件（配合 VUE2-4.7 的 `$attrs` 做透明封装）。将 `$listeners` 与 `$emit` 混用时要避免重复触发同一事件。
- 官方推荐：父组件监听子组件事件、子组件通过 `$emit` 上报是标准通信方式；兄弟组件、跨层组件通信不要滥用 `$on`/EventBus（VUE2-9.3 的实例事件示例给出了边界），Vuex 项目中使用 store 或事件总线要明确清理。

官方链接：[Vue 2 指南：自定义事件](https://v2.cn.vuejs.org/v2/guide/components-custom-events.html)、[Vue 2 API：vm.$emit](https://v2.cn.vuejs.org/v2/api/#vm-emit)、[Vue 2 API：vm.$listeners](https://v2.cn.vuejs.org/v2/api/#vm-listeners)。

## 自测

1. 组件上的 `@click` 与 `.native` 有什么区别？
2. `$emit('update:value', v)` 通常配合哪个修饰符？
3. 祖父组件能直接收到孙子组件的事件吗？
