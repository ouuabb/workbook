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

## 自测

1. 为什么事件总线监听必须在 `beforeDestroy` 解绑？
2. `$off('event')` 不传回调会发生什么？
3. 事件总线与 Vuex 分别适合什么数据？
