## 概念

`reactive(obj)` 接收对象、数组或集合，返回一个 Proxy。读属性时在 getter 里收集依赖，写属性时在 setter 里派发更新，所以 `state.theme = 'light'` 能让模板重新渲染。

返回的代理和原对象共享同一份数据，不是拷贝。区别只在于：只有通过代理读写才会被追踪。

reactive 没有 `.value`。它适合装「一组互相关联的状态」，比如设置的几项字段；单个标量或需要整体替换的状态，用 ref 更顺手。

## 最小示例

```vue
<script setup>
import { reactive } from 'vue'

const settings = reactive({ theme: 'dark', timeoutMs: 8000 })

function toggleTheme() {
  settings.theme = settings.theme === 'dark' ? 'light' : 'dark'
}

function resetTimeout() {
  settings.timeoutMs = 8000
}
</script>

<template>
  <p>主题 {{ settings.theme }} · 超时 {{ settings.timeoutMs }}ms</p>
  <button @click="toggleTheme">切换主题</button>
  <button @click="resetTimeout">恢复默认</button>
</template>
```

## 边界与常见错误

- 传原始值：`reactive(0)`、`reactive('dark')` 会把值原样返回，控制台打印 `[Vue warn] value cannot be made reactive: 0`，之后改它页面不动。
- 传 Date 或 ref：`reactive(new Date())` 原样返回（Date 不在可代理目标类型里）；`reactive(ref(0))` 会先解包再包成普通对象，`.value` 在结果上并不存在。
- 整体替换：`let state = reactive({...}); state = reactive({...})` 之后模板访问的仍是旧代理，页面不更新；换成 `const` 则直接报 `Assignment to constant variable.`。
- 解构取属性：`const { theme } = settings` 拿到的是当时的字符串，后续改 `settings.theme` 不会让它更新。

## 项目落点

- vue3 参考版 `starters/vue3-project/src/stores/settings.js`：`export const settingsStore = reactive({ theme, density, timeoutMs, historyLimit })`（:56-69）把四项设置收进一个容器，`setTheme` 里写 `settingsStore.theme = theme`（:81），`SettingsGeneralView.vue` 的模板直接读 `settingsStore.timeoutMs`（:150）。
- vue3 练习版 `starters/vue3-project-exercises/src/stores/settings.js`：阶段 10（设置与数据）以 `@todo`/`@card` 标注，要求把设置对象改成 reactive 容器，并补齐 setTheme、setDensity 等写入函数。
- vue2 对照 `starters/vue2-project/src/store/modules/settings.js`：Vue 2 用 `data() { return { theme: 'dark', timeoutMs: 8000 } }`，模板直接取 `theme`；没有 reactive，响应式是实例初始化时用 `Object.defineProperty` 对 data 递归定义的。

## 自测

1. 相比 ref，reactive 少了什么、多了什么限制？
2. `reactive(0)` 为什么会警告？
3. 为什么整体替换 reactive 的返回值后页面不更新？

<details>
<summary>参考答案</summary>

1. 少了 `.value`（直接访问属性），多了「只能接收对象/集合」的限制，并且整体替换会断掉依赖。
2. 原始值不能被 Proxy 代理，Vue 只能原样返回，Proxy 的 getter/setter 不会参与，依赖无从收集。
3. 依赖登记在旧代理上；重赋值只是把变量指向新代理，模板里编译好的访问表达式仍走旧代理。

</details>