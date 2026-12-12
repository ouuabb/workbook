## 概念

生命周期钩子是 Vue 在组件生命周期的固定节点上提供的一组注册函数：`onBeforeMount`、`onMounted`、`onBeforeUpdate`、`onUpdated`、`onBeforeUnmount`、`onUnmounted`，另外还有 `onActivated`、`onDeactivated` 与 `onErrorCaptured`。在 `<script setup>` 里调用它们，回调会被登记到当前组件实例上，组件走到那个节点时由框架调用。

组合式 API 没有 `beforeCreate` 与 `created`：`setup` 本身就在这两个节点之间执行，初始化逻辑直接写在 setup 顶部即可。这是从选项式迁移时最容易找错的地方。

钩子的价值在时机：`onMounted` 之后才能拿到真实 DOM，`onUnmounted` 之前资源还合法可用。把「需要 DOM」「需要清理」「需要响应渲染完成」的逻辑放到对应钩子里，而不是全塞进 setup。

注册必须发生在 setup 的同步执行段。`await` 之后再调用 `onMounted`，当前实例上下文已经丢了，回调不会被挂到任何组件上，开发环境会提示没有活动实例。

## 最小示例

```vue
<script setup>
import { onBeforeMount, onMounted, onUnmounted, ref } from 'vue'

const phase = ref('setup')
const log = ref([])

onBeforeMount(() => { phase.value = 'beforeMount' })
onMounted(() => {
  phase.value = 'mounted'
  log.value.push('mounted：DOM 已就绪，可以聚焦或测量')
})
onUnmounted(() => {
  log.value.push('unmounted：定时器、监听、订阅在这里释放')
})
</script>

<template>
  <p>当前阶段：{{ phase }}</p>
  <ul><li v-for="line in log" :key="line">{{ line }}</li></ul>
</template>
```

## 边界与常见错误

- 在钩子回调里找 `this`：组合式中没有 this，用闭包里的 ref 和 props。
- 把 `beforeCreate`/`created` 当钩子名导入：Vue 3 组合式没有，对应位置就是 setup。
- 在 `await` 之后注册钩子：实例上下文丢失，钩子挂不上，只有告警没有效果。
- 以为 `onMounted` 表示「整个页面加载完成」：它只保证本组件 DOM 已插入，图片、异步子组件、数据都没保证。
- 在 `onUpdated` 里无守卫地改状态：每次渲染又排一次更新，界面卡住或控制台刷警告。

## 项目落点

- 参考版 `starters/vue3-project/src/components/AppShell.vue`：`onMounted` 启动时钟 `setInterval`，`onUnmounted` 里 `clearInterval` 并把定时器置 null——钩子成对，生命周期一进一出。
- 参考版 `starters/vue3-project/src/views/DashboardView.vue`：`onMounted` 里订阅 `requestBus` 并聚焦快捷输入框，`onUnmounted` 里用同一个具名回调 `off`。
- 练习版 `starters/vue3-project-exercises/src/components/AppShell.vue`：阶段 1（骨架与路由）的应用壳骨架，按本卡补时钟的挂载与卸载。
- Vue2 对照 `starters/vue2-project/src/App.vue`：`created()` 记录启动时间，注释列出八个选项式钩子 beforeCreate→created→beforeMount→mounted→beforeUpdate→updated→beforeDestroy→destroyed；Vue 3 把 destroy 改成 unmount。

## 自测

1. 组合式 API 为什么没有 created？
2. `onMounted` 与 `onBeforeMount` 的差别？
3. 钩子为什么不能在 `await` 之后注册？

<details>
<summary>参考答案</summary>

1. `setup` 就在 created 的位置执行，初始化逻辑直接写在 setup 里，不需要单独的钩子。
2. `onBeforeMount` 时真实 DOM 还没创建；`onMounted` 时组件 DOM 已插入文档。
3. 注册钩子需要当前组件实例上下文，`await` 之后函数已不在那次同步调用栈里，上下文丢失。

</details>