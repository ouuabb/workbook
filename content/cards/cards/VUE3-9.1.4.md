## 概念
mixin 是选项对象的隐式合并：组件的 data、methods、生命周期与 mixin 同名项合并，逻辑通过 `this` 取实例；composable 是普通函数显式返回，调用方决定解构哪些、命名成什么。前者自动注入，后者显式接线。

来源可追踪是最大差别。mixin 的 `notify` 从哪来、被谁覆盖，只能翻 `mixins` 数组；composable 在文件顶部 import，跳转、重命名、删依赖都能被编辑器追踪，打包也能按使用摇树。

冲突处理相反：mixin 同名 data/method 后者覆盖前者，生命周期则按 mixin 到组件的顺序全部执行；composable 由调用方重命名解构（`const { push: toast } = useNotifications()`），冲突在命名处就暴露。

Vue 3 仍支持 mixin，但官方建议新代码用组合式函数。迁移时把 mixin 的 `this.xxx` 改成显式参数或返回值，把 `beforeDestroy` 退订改成 `onUnmounted`，把 `this.$slots` 改成 `useSlots()`。

## 最小示例
```vue
<script setup>
import { useNotifications } from '@/composables/useNotifications'

const { push: notify } = useNotifications()
const { push: toast } = useNotifications()

function save() {
  notify('已保存', 'success')
}

function copy() {
  toast('已复制', 'info')
}
</script>

<template>
  <button type='button' @click='save'>保存</button>
  <button type='button' @click='copy'>复制</button>
</template>
```
同一个 hook 调用两次拿到的仍是同一份队列；重命名解构让两个 `push` 不冲突。

## 边界与常见错误
- mixin 同名 method 覆盖：组件方法与 mixin 方法同名时组件优先，多个 mixin 时后注册的覆盖先注册的，排查只能读源码。
- 以为 mixin 生命周期只执行一次：多个 mixin 与组件的同名钩子会按顺序全部执行。
- 把 mixin 改成 composable 时忘了 return：模板拿不到 `items`，运行时才报属性不存在。
- composable 返回值同名冲突：两个 hook 都返回 `push`，后解构的覆盖前一个；用 `push: toast` 重命名。
- 依赖 `this` 的 mixin 逻辑直接搬进 composable：`this` 是 undefined，必须改成参数或闭包。
- 在 composable 里隐式依赖全局 store：复用页面越多越难替换；mixin 时代这种隐式依赖更常见。

## 项目落点
- `vue3-project/src/composables/useToast.js`：120 行注释对比 mixin 的 `this.notify` 与组合式函数的显式返回；`ToastHost.vue` 86 行解构 `{ items, seq, dismiss }`。
- `vue3-project/src/views/DashboardView.vue`：245 行 `const { push: pushToast } = useToast()`，重命名避免与局部变量冲突。
- `vue2-project/src/mixins/toastMixin.js`：28 行 `export const toastMixin` 把 `notify` 等方法挂到 `this`，69 行说明 mixin 隐式合并、命名冲突风险。
- 练习版第 8 阶段 `vue3-project-exercises/src/composables/useToast.js`：按 spec §7 标 `@card VUE3-9.1.4`，练习是给同一队列写两个重命名解构并验证不冲突。
- Vue2 对照：`vue2-project/src/components/ToastHost.vue` 通过 `mixins: [toastMixin]` 获得 `notify`，Vue 3 改为 import 加解构；Vue 2 的 `$on/$off` 事件总线在 Vue 3 中移除，项目改用 `requestBus` 的 mitt。

## 自测
1. mixin 与 composable 在来源可见性上的差别是什么？
2. 两个 composable 都返回 `push` 时怎么办？
3. mixin 生命周期与 composable 生命周期在注册方式上有何不同？

<details>
<summary>参考答案</summary>

1. mixin 由 `mixins` 数组隐式合并，同名覆盖难追踪；composable 由 import 与解构显式接入，跳转与重命名可追踪。
2. 解构时重命名，例如 `const { push: toast } = useNotifications()`，或只解构需要的字段。
3. mixin 的生命周期随选项合并自动执行；composable 在函数体内调用 `onMounted`/`onUnmounted` 显式注册，并且只在 setup 同步阶段有效。

</details>