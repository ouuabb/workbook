## 概念

`provide` 和 `inject` 用来跨层级传值，避免把同一个 prop 从父到子一层层往下递。祖先组件提供值，任意深度的后代都能按 key 取用，中间组件不需要知道这件事。

它解决的是“这条链路上的组件都需要某个依赖”，不是全局状态管理。provide 的作用范围是当前组件子树，兄弟组件、父级和另一棵子树都注入不到。

key 建议用 `Symbol`，避免字符串重名。注入时可以给默认值，后代在缺少 provider 时仍能工作；但默认值只是兜底，不应该掩盖忘记 provide 的错误。

如果只是父子两层，props 和 emit 更直接；层级深、多个后代共用同一个依赖时，provide/inject 才划算。

## 最小示例

```vue
<script setup>
import { provide, reactive } from 'vue'
import AppShell from './components/AppShell.vue'

const appMeta = reactive({
  name: 'Vue 3 API 调试台',
  version: '1.0.0',
})
provide('appMeta', appMeta)
</script>

<template>
  <AppShell />
</template>
```

后代组件写 `const meta = inject('appMeta')`，无论嵌套多深都能拿到同一个对象。

## 边界与常见错误

- 在兄弟组件里 inject：它们没有祖先关系，拿到 undefined。
- provide 普通对象后期改字段，后代看不到变化；响应式要额外处理，见下一张卡。
- 注入时不写默认值，缺少 provider 时得到 undefined，模板取值直接报错。
- 用字符串 key 且多个模块重复 provide，后提供的会覆盖先提供的。
- 后代直接修改注入的对象，绕过了提供方的更新逻辑，状态来源变模糊。
- 在 `await` 之后才调用 provide，组件实例上下文已丢失，注入方拿不到值。

## 项目落点

- vue3 参考版 `vue3-project/src/App.vue`：`provide('appMeta', reactive({ name, version, tagline }))`，把应用元信息提供给整棵路由树。
- vue3 参考版 `vue3-project/src/components/AppShell.vue`：`inject('appMeta', { name: 'Vue 3 API 调试台', version: '1.0.0' })`，带默认值兜底，单独渲染外壳也不会崩。
- vue3 练习版 `vue3-project-exercises/src/App.vue`：阶段 8 的对应练习，`@todo VUE3-7.4.1` 标出 provide 的作用域边界。
- vue2 对照 `vue2-project/src/components/AppShell.vue`：`inject: { appMeta: { from: 'appMeta', default: () => ({...}) } }`，对象默认值同样要写成工厂函数。

## 自测

1. provide 的值能被兄弟组件 inject 到吗？
2. 为什么建议用 Symbol 作为注入 key？

<details>
<summary>参考答案</summary>

1. 不能。provide 只对当前组件的后代生效，兄弟不在作用域内。
2. 避免不同库或模块用同名字符串互相覆盖，Symbol 天然唯一。

</details>
