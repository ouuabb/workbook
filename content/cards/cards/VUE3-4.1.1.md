## 概念

`watch(source, callback, options)` 在某个响应式数据变化之后执行副作用：请求、写 localStorage、操作 DOM、同步另一份状态。它把「谁变了」和「变了之后做什么」写在调用处，所以适合依赖明确、但结果不是纯计算值的场景；需要算出一个值给模板读时应该用 computed。

三条默认语义先记住：惰性（建立时不执行，除非 `immediate: true`）、浅层（源是 ref 时只比较 `.value` 的引用）、异步批处理（同一轮里的多次修改合并成一次回调，回调默认排在组件渲染之前）。

它返回一个停止函数。在 setup 里创建的 watcher 挂在组件作用域上，随卸载自动停止；在 store、路由守卫、脚本里创建时没有组件托管，必须自己保存并调用返回值。

## 最小示例

```vue
<script setup>
import { ref, watch } from 'vue'

const keyword = ref('')
const hint = ref('还没开始输入')

watch(keyword, (next, prev) => {
  hint.value = `从「${prev || '空'}」改为「${next || '空'}」`
})
</script>

<template>
  <input v-model="keyword" placeholder="输入关键字" />
  <p>{{ hint }}</p>
</template>
```

## 边界与常见错误

- 以为 watch 会立即跑一次：默认惰性，首屏初始化要么加 `immediate: true`，要么在 setup 里显式调用同一个同步函数，后者更可控。
- 监听 ref 里的对象属性却忘了 `deep`：`watch(draft, cb)` 只在 `.value` 换引用时触发，改 `draft.value.url` 收不到通知。
- 在回调里改被监听的状态：源可能被程序性写入再次点亮，需要忽略时先 `stop()` 再赋值、再重建 watcher。
- 把回调写成 async 并指望它按顺序完成：watch 不返回 Promise，多次触发会让异步副作用乱序，得加序号或取消上一轮。
- 在模块顶层创建 watch 又不保存返回值：没有组件作用域可挂，watcher 永久存活，热更新和测试里最容易暴露。

## 项目落点

- 参考版 `starters/vue3-project/src/stores/history.js`：`watch(() => useSettingsStore().historyLimit, () => trim())` 用 getter 源惰性监听设置项，变化时按上限截断历史，回调只用新值。
- 练习版 `starters/vue3-project-exercises/src/stores/history.js`：阶段 2（状态与持久化）的练习项落在同一位置，要求补上这条 watch 与截断动作。
- Vue2 对照 `starters/vue2-project/src/views/RequestDetailView.vue`：Vue 2 用 `watch: { '$route.params.requestId'() {} }` 选项声明同类副作用，回调同样收到新旧值。

## 自测

1. watch 建立时为什么不执行回调？想立刻执行有哪两种写法？
2. watch 返回值是什么？什么情况下必须手动调用它？
3. 同样是响应式数据变化，什么时候该用 computed 而不是 watch？

<details>
<summary>参考答案</summary>

1. 设计上是惰性的，只有源变化才触发。可以传 `{ immediate: true }`，也可以在 setup 里显式调用一次同步函数。
2. 返回 stop 函数。在非组件作用域（store、路由守卫、脚本、测试）创建 watcher 时必须手动调用，否则监听泄漏。
3. 结果是纯计算值、要交给模板或别的计算逻辑时用 computed；需要产生副作用（请求、存储、DOM）时才用 watch。

</details>