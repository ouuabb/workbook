---
id: VUE2-4.10
title: 组件注册：全局组件与局部组件
series: 4
project_refs:
  - starters/vue2-project/src/main.js
  - starters/vue2-project/src/App.vue
coverage_level: exercised
verification: 练习版 src/App.vue:47 的 @card 注释；AppShell 通过局部 components 注册并在模板使用
---

# VUE2-4.10 组件注册：全局组件与局部组件

## 概念

- 局部注册：在组件选项 `components: { MyLayout, MyButton }` 中声明，只在该组件模板可用。
- 全局注册：`Vue.component('app-button', MyButton)`，必须在 `new Vue` 之前，之后所有组件都能用。
- 组件名推荐 PascalCase（`MyButton`），DOM 模板里用 kebab-case（`<app-button>`），SFC 模板两种都支持。
- 全局注册的组件会进入最终包，无法被 tree-shaking 剔除；业务组件优先局部注册。

## 最小示例

```js
// src/main.js
import Vue from 'vue'
import App from './App.vue'
import MyButton from '@/components/MyButton.vue'

Vue.component('app-button', MyButton)

new Vue({
  render: h => h(App)
}).$mount('#app')
```

```vue
<!-- src/App.vue -->
<template>
  <div id="app">
    <app-shell>
      <app-button @click="save">保存</app-button>
    </app-shell>
  </div>
</template>

<script>
import MyLayout from '@/components/MyLayout.vue'
import MyButton from '@/components/MyButton.vue'

export default {
  name: 'App',
  components: { MyLayout, MyButton }
}
</script>
```

```js
// 递归组件：组件在自己的模板里引用自己，必须有 name
export default {
  name: 'TreeNode',
  props: { node: { type: Object, required: true } }
}
```

## 边界与常见错误

- 全局组件注册晚于 `new Vue` 时，根组件首次渲染找不到标签，控制台报 Unknown custom element。
- 局部注册的键名决定模板标签名；注册 `MyButton` 后写 `<MyButton>` 或 `<app-button>` 都可以，写错拼写不会报编译错误。
- 递归组件依赖 `name` 选项；没有 `name` 时模板里无法引用自身。
- 全局组件与局部组件同名时局部优先；排查「样式/行为不对」先看是否注册了同名全局组件。

## 项目落点

- `starters/vue2-project/src/main.js` 只做根实例创建与插件安装，业务组件保持局部注册。
- `starters/vue2-project/src/App.vue` 的 `components` 选项注册布局与通用组件，模板使用 kebab-case 标签。

## 补充：递归组件、循环引用与内联模板边界（VUE2-15.8 并入）

- 递归组件：组件必须通过 `name` 选项显式声明名字，才能在自身模板里用 `<MyTree>` 引用自己（SFC 中没有 `name` 时自引用会失败；用局部 `components: { MyTree: MyTree }` 自引用也不可靠）。递归必须有终止条件（如 `v-if="item.children && item.children.length"`），否则无限递归导致栈溢出/浏览器卡死；深层树注意渲染性能，必要时用虚拟滚动。
- 全局注册的组件递归时可直接写自己的全局名，但仍推荐声明 `name`；`Vue.component('tree-item', ...)` 后模板写 `<tree-item>`。递归组件中的 `v-for` 要为每层加稳定 `key`；Vue 2 的 `$emit` 只在当前实例触发，不会自动向上冒泡，递归树里需要每层显式监听并向上转发，或通过 provide/inject、Vuex 处理跨层通信。
- 循环引用：模块 A 引入 B、B 引入 A 时，同步 `components: { B }` 可能在注册阶段拿到 `undefined`（ES Module 循环依赖 + 组件对象尚未求值）。解决办法：把其中一方改为在 `beforeCreate` 钩子里延迟注册：`beforeCreate() { this.$options.components.ChildB = require('./ChildB.vue').default }`（或异步组件工厂 `() => import('./ChildB.vue')`）；也可以在 `mounted` 后用异步组件，但递归树通常用 `name` 自引用避免循环依赖。
- `beforeCreate` 注册的时机：此时实例尚未初始化 data/methods，但 `$options.components` 已存在，可在 `beforeCreate` 中动态补充局部组件；不要在这里访问 `this.$refs`、data。异步组件作为循环引用解决方案比递归导入更安全，但要注意加载时序与 loading 占位。
- 内联模板：子组件标签内写 `inline-template`，把标签内内容当作子组件自己的模板编译（组件选项 `template` 会被忽略），作用域是子组件实例而不是父级；Vue 2 中仍支持但文档不推荐，SFC 项目几乎不用，且容易混淆作用域与 `v-slot`。`x-template`：`<script type="text/x-template" id="my-template">...</script>` 后 `template: '#my-template'`，用于无构建的完整版 Vue（`vue.js`）或演示页；本项目是 SFC + 运行时构建（`vue.runtime.esm.js`），`template` 字符串选项不可用，模板在构建期编译，禁止用 `x-template`/`inline-template` 规避 SFC 规范。
- 单文件模板限制：SFC `<template>` 必须只有一个根元素（Vue 2 不支持多根 fragment），`<template>` 不能直接放多个并列根或作为条件根；`v-if` 与 `v-else` 可以在同一根层切换。`<template>` 标签内不要写 `<script>`/`<style>`；`lang="pug"` 等需要对应 loader，项目未配置时不要使用。inline template 与 x-template 都不是本项目约定，出现时按错误处理而非新增支持。

官方链接：[Vue 2 指南：递归组件](https://v2.cn.vuejs.org/v2/guide/components-edge-cases.html#%E9%80%92%E5%BD%92%E7%BB%84%E4%BB%B6)、[Vue 2 指南：循环引用](https://v2.cn.vuejs.org/v2/guide/components-edge-cases.html#%E5%BE%AA%E7%8E%AF%E5%BC%95%E7%94%A8)、[Vue 2 指南：内联模板](https://v2.cn.vuejs.org/v2/guide/components-edge-cases.html#%E5%86%85%E8%81%94%E6%A8%A1%E6%9D%BF)、[Vue 2 指南：X-Template](https://v2.cn.vuejs.org/v2/guide/components-edge-cases.html#X-Template)。

## 自测

1. 全局注册与局部注册的适用场景？
2. DOM 模板里为什么推荐 kebab-case？
3. 递归组件为什么必须有 `name`？
