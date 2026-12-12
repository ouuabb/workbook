## 概念

`onMounted` 在组件首次挂载完成、真实 DOM 已插入文档之后执行，每个实例只执行一次；被 `KeepAlive` 缓存后重新激活不会再次触发（那由 `onActivated` 负责）。它是第一个可以安全读写 DOM 的钩子。

最常见的落点：聚焦输入框、测量元素尺寸、初始化依赖 DOM 的第三方库、启动定时器、订阅事件总线、补发需要真实布局信息的请求。

因为父组件的 `onMounted` 晚于所有子组件 `mounted`（见父子挂载顺序那张卡），在父的 `onMounted` 里通过模板 ref 读子组件实例是安全的；反过来，子组件的 `onMounted` 不能指望父的 `onMounted` 已经跑过。

在 `onMounted` 里修改响应式状态会多触发一次渲染。能放在 setup 里的数据初始化就别拖到这里。服务端渲染时该钩子不执行，依赖它做首屏初始化容易出现客户端与服务端不一致。

## 最小示例

```vue
<script setup>
import { onMounted, ref } from 'vue'

const inputEl = ref(null)
const width = ref(0)

onMounted(() => {
  inputEl.value?.focus()
  width.value = inputEl.value?.offsetWidth ?? 0
})
</script>

<template>
  <input ref="inputEl" placeholder="挂载后自动聚焦" />
  <p>输入框宽度 {{ width }}px</p>
</template>
```

## 边界与常见错误

- 在 setup 顶层直接读 `inputEl.value`：组件还没挂载，值是 null。
- 给 `v-if` 为假的元素挂 ref 并期待 `onMounted` 里能拿到：元素根本没渲染，ref 是 null。
- 以为每次路由切换都会重新触发 `onMounted`：组件被复用时不会重新挂载，得监听路由参数。
- 在 `onMounted` 里再调用一次 `onMounted`：钩子只执行一次，注册的第二个回调不会在之后被调用。
- 把阻塞性的同步重活放进 `onMounted`：首屏已可见但交互被卡住，SSR 下还不执行。

## 项目落点

- 参考版 `starters/vue3-project/src/views/DashboardView.vue`：`onMounted(() => { quickInput.value?.$el?.focus() })` —— AppInput 的根元素就是原生 input，经 `$el` 取 DOM 再聚焦；同一个 `onMounted` 里还订阅了 `requestBus`。
- 参考版 `starters/vue3-project/src/components/AppShell.vue`：`onMounted` 里设置时钟初值并启动 `setInterval`，与 `onUnmounted` 的清理成对。
- 练习版 `starters/vue3-project-exercises/src/views/DashboardView.vue`：阶段 9（生命周期与清理）补自动聚焦与订阅。
- Vue2 对照 `starters/vue2-project/src/views/DashboardView.vue`：`mounted()` 里 `this.$refs.recentPanel` 才有值，注释提醒 `created` 阶段 `$refs` 还是 undefined。

## 自测

1. `onMounted` 执行时 DOM 处于什么状态？
2. 为什么不能在 setup 顶层读模板 ref 的值？
3. `KeepAlive` 缓存组件重新显示时会触发 `onMounted` 吗？

<details>
<summary>参考答案</summary>

1. 组件模板已经渲染成真实 DOM 并插入文档，可以测量、聚焦、读取。
2. setup 执行时组件尚未渲染，模板 ref 还没被赋值，读到 null。
3. 不会。它只触发 `onActivated`；`onMounted` 只在首次挂载时执行一次。

</details>