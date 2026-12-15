---
id: VUE2-7.3
title: 事件总线（EventBus）
series: 7
project_refs:
  - starters/vue2-project/src/mixins/toastMixin.js
  - starters/vue2-project/src/components/ToastHost.vue
coverage_level: exercised
verification: 练习版 ToastHost.vue:78 的 @todo；任意组件 $bus.$emit 后 ToastHost 显示提示
---

# VUE2-7.3 事件总线（EventBus）

## 概念

- 事件总线是一个空的 Vue 实例：`export const bus = new Vue()`，用 `$on`/`$emit`/`$off` 通信。
- 适合「通知类」跨组件消息：toast、全局快捷键、刷新指令；不适合承载业务状态。
- Vue 2 的 `$on` 不会自动解绑，组件销毁前必须 `$off`，否则回调持有已销毁实例造成泄漏。
- Vue 3 移除了 `$on`/`$off`，迁移时要用 mitt 等库；Vue 2 项目可直接用实例。

## 最小示例

```js
// src/mixins/toastMixin.js
import Vue from 'vue'

export const toastBus = new Vue()

export function notify(message, type = 'info') {
  toastBus.$emit('toast:push', { message, type, at: Date.now() })
}

export default {
  created() {
    toastBus.$on('toast:push', this.onToast)
  },
  beforeDestroy() {
    toastBus.$off('toast:push', this.onToast)
  },
  methods: {
    onToast(payload) {
      this.$emit('toast', payload)
    }
  }
}
```

```js
// 任意组件
import { notify } from '@/mixins/toastMixin'
notify('已保存', 'success')
```

## 边界与常见错误

- `$off('toast:push')` 不传回调会移除所有监听者；清理时传同一函数引用。
- 总线事件没有「历史」，晚订阅的组件收不到之前的事件；需要状态回放时用 Vuex。
- 事件名建议加命名空间（`toast:push`），避免与组件自定义事件混淆。
- 同一组件多次 `$on` 同一事件会重复执行；创建时注册一次即可。

## 项目落点

- `starters/vue2-project-exercises/src/components/ToastHost.vue:78` 的 7.4.3 练习：订阅 `toastBus` 的 `toast:push`，在 `beforeDestroy` 取消订阅。
- `starters/vue2-project/src/mixins/toastMixin.js` 导出 `toastBus` 与 `notify()`，供全局调用。

## 补充：实例事件 API 签名与清理边界（VUE2-15.9 并入）

- `vm.$on(event, callback)`：监听当前实例事件，支持事件名数组（2.6+）；`callback(args...)` 收到的参数是 `$emit` 的后续参数；返回实例本身。`vm.$once(event, callback)` 监听一次后自动移除；`vm.$off([event, callback])`：不传参数清空所有监听，传 event 移除该事件所有回调（也支持事件数组），传 event + callback 只移除对应回调；`vm.$emit(event, ...args)` 触发当前实例上的监听并返回实例（可链式）。与 DOM `addEventListener` 不同，它们完全在 Vue 实例事件系统内，不冒泡、不跨实例、不触发原生 DOM 事件。
- `$on`/`$once`/`$off`/`$emit` 与组件自定义事件的关系：父组件模板上的 `@my-event` 本质是父级在子组件实例上注册监听，子组件 `$emit('my-event')` 触发的是父级注册的监听，而不是子组件自己的 `$on` 监听；在组件内部用 `this.$on('my-event', fn)` 注册的监听只有自己 `$emit` 才会触发，父级监听不会触发它。EventBus 正是用一个空 Vue 实例作为事件中心，让没有父子关系的组件通过 `$on`/`$emit` 通信；不要把 EventBus 与父子 `$emit` 事件混为一谈。
- EventBus 生命周期：单例 `bus = new Vue()` 在模块作用域创建（不要每次组件创建都 new 一个），使用 `bus.$on('event', handler)` 在 `created` 注册、`beforeDestroy` 中 `bus.$off('event', handler)` 移除；只传 event 会移除该事件**所有**组件的监听，多组件共存时必须传同一个 handler 引用。`$once` 注册的监听只触发一次，适合“一次性完成/通知”；EventBus 是全局对象，组件销毁后不清理会导致内存泄漏和重复回调（同一 handler 在重建后重复注册会触发多次）。
- 实例销毁时：Vue 2 的 `$destroy()` 会调用 `vm.$off()` 清空**该实例自己**的事件监听，但 EventBus 监听是注册在 bus 实例上的，不受被销毁组件影响，仍必须手动 `bus.$off`。组件内 `$on` 订阅自身事件通常也应在 `beforeDestroy` 清理（尤其是回调引用了外部闭包/定时器的场景）。
- 常见错误：`$off('event')` 不带 handler 导致误删其他组件监听；在异步回调（setTimeout/Promise）中注册监听而组件已销毁，回调仍触发；用 EventBus 传递本可由 props/events/store 表达的状态；在 Vuex 项目中混用 EventBus 造成状态来源不清。Vue 3 移除实例 `$on`/`$off`/`$once`，EventBus 迁移通常改用 mitt/tiny-emitter 或 Pinia；Vue 2 项目继续使用此处 API。项目 `starters/vue2-project/src/mixins/toastMixin.js`（ToastHost.vue 监听 `toastBus`）在 `created` 注册、`beforeDestroy` 解绑，是标准清理示例。

官方链接：[Vue 2 指南：事件总线](https://v2.cn.vuejs.org/v2/guide/components-edge-cases.html#%E9%80%9A%E8%BF%87%E4%BA%8B%E4%BB%B6%E6%80%BB%E7%BA%BF%E9%80%9A%E4%BF%A1)、[Vue 2 API：vm.$on](https://v2.cn.vuejs.org/v2/api/#vm-on)、[Vue 2 API：vm.$emit](https://v2.cn.vuejs.org/v2/api/#vm-emit)、[Vue 2 API：vm.$off](https://v2.cn.vuejs.org/v2/api/#vm-off)。

## 自测

1. 为什么事件总线监听必须在 `beforeDestroy` 解绑？
2. `$off('event')` 不传回调会发生什么？
3. 事件总线与 Vuex 分别适合什么数据？
