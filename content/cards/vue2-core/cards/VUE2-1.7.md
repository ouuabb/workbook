---
id: VUE2-1.7
title: 自定义指令
series: 1
project_refs:
  - starters/vue2-project/src/components/AppInput.vue
  - starters/vue2-project/src/views/RequestDetailView.vue
coverage_level: referenced
verification: 对照 Vue 2「自定义指令」文档；在 AppInput 中找自动聚焦/点击外部的原生实现并思考指令替代
---

# VUE2-1.7 自定义指令

## 概念

- Vue 2 指令用 `Vue.directive(name, options)` 全局注册，或组件 `directives: { name: options }` 局部注册。
- 钩子：`bind`、`inserted`、`update`、`componentUpdated`、`unbind`；参数为 `el`、`binding`、`vnode`、`oldVnode`。
- `binding.value` 是表达式值，`binding.arg` 是 `v-foo:arg` 的 arg，`binding.modifiers` 是修饰符对象。
- 指令适合直接操作 DOM 的横切逻辑：聚焦、点击外部、权限隐藏、拖拽；不要用它替代组件状态。

## 最小示例

```js
// src/directives/focus.js
export default {
  inserted(el, binding) {
    if (binding.value !== false) {
      el.focus()
    }
  },
  update(el, binding) {
    if (binding.value && binding.oldValue === false) {
      el.focus()
    }
  }
}
```

```vue
<template>
  <input v-focus="autoFocus" v-model="value" />
</template>

<script>
import focus from '@/directives/focus'

export default {
  name: 'AutofocusInput',
  directives: { focus },
  props: { value: { type: String, default: '' }, autoFocus: Boolean }
}
</script>
```

## 边界与常见错误

- `bind` 时元素可能还没插入文档，聚焦要放 `inserted`。
- 指令名不要用 `v-` 前缀注册；模板里才写 `v-focus`。
- 钩子里的 `this` 不是组件实例，需要组件数据请通过 `binding.value` 传入。
- 指令更新依赖 `update`，但子组件更新要用 `componentUpdated`；Vue 3 的 `mounted`/`updated` 钩子名在 Vue 2 不存在。

## 项目落点

- `starters/vue2-project/src/components/AppInput.vue` 用 `$refs` + `mounted` 实现聚焦，可对比指令写法。
- `starters/vue2-project/src/views/RequestDetailView.vue` 用原生监听处理点击外部关闭下拉，可抽成 `v-click-outside`。

## 补充：自定义指令 API 细节（VUE2-15.11 并入）

- 注册：全局 `Vue.directive('focus', definition)`，局部 `directives: { focus: definition }`；模板里写成 `v-focus`，指令名在 JS 中用 camelCase、模板中用 kebab-case。局部优先于全局同名指令。
- 钩子签名（四个参数）：`bind(el, binding, vnode, oldVnode)` 只调用一次；`inserted(el, binding, vnode, oldVnode)` 元素插入父节点后调用；`update(el, binding, vnode, oldVnode)` 所在组件 VNode 更新时、子组件更新前调用；`componentUpdated(el, binding, vnode, oldVnode)` 所在组件及子组件更新后调用；`unbind(el, binding, vnode, oldVnode)` 解绑时调用一次。
- `binding` 对象：`name`（指令名，不含 `v-`）、`value`（当前绑定值，如 `v-demo="x"` 的 `x`）、`oldValue`（上一次值，`bind` 时为 `undefined`）、`expression`（表达式字符串 `"x"`）、`arg`（`v-demo:foo` 的 `foo`）、`modifiers`（`v-demo.lazy.camel` 得到 `{ lazy: true, camel: true }`，无修饰符时为 `{}`）。
- 函数简写：`Vue.directive('demo', function (el, binding) {})` 等价于同时提供 `bind` 和 `update`，**不包含** `inserted`；需要自动 focus、测量尺寸或依赖父 DOM 时，必须用对象写法并在 `inserted` 中执行。
- 清理边界：在 `inserted`/`bind` 中绑定的原生事件、定时器、ResizeObserver 等要在 `unbind` 中移除；`update` 每次组件更新都会触发（即使值未变），不要在里面做重活；`v-if` 销毁元素会触发 `unbind`，`v-show` 只切换样式不会。
- 指令钩子里的 `this` 不是组件实例；需要访问组件用 `vnode.context`（不要依赖 `vnode` 内部结构），需要修改数据应通过回传给组件的回调或 `binding.value`。
- `update`/`componentUpdated` 的 `binding.oldValue` 可用于比较新旧值；`bind` 阶段不能保证元素已在文档中，尺寸/焦点/滚动相关逻辑放 `inserted`。
- Vue 3 的指令钩子改名为 `beforeMount`/`mounted`/`beforeUpdate`/`updated`/`beforeUnmount`/`unmounted`，Vue 2 项目仍使用上表五个钩子，不要混用。

官方链接：[Vue 2 自定义指令](https://v2.cn.vuejs.org/v2/guide/custom-directive.html)、[Vue 2 API：Vue.directive](https://v2.cn.vuejs.org/v2/api/#Vue-directive)。

## 自测

1. 想在元素插入 DOM 后聚焦，用哪个钩子？为什么不是 `bind`？
2. `binding.arg` 对应模板里的哪一段？
3. 自定义指令与组件分别适合什么场景？
