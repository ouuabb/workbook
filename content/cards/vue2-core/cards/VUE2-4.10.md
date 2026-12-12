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

- 局部注册：在组件选项 `components: { AppShell, AppButton }` 中声明，只在该组件模板可用。
- 全局注册：`Vue.component('app-button', AppButton)`，必须在 `new Vue` 之前，之后所有组件都能用。
- 组件名推荐 PascalCase（`AppButton`），DOM 模板里用 kebab-case（`<app-button>`），SFC 模板两种都支持。
- 全局注册的组件会进入最终包，无法被 tree-shaking 剔除；业务组件优先局部注册。

## 最小示例

```js
// src/main.js
import Vue from 'vue'
import App from './App.vue'
import AppButton from '@/components/AppButton.vue'

Vue.component('app-button', AppButton)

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
import AppShell from '@/components/AppShell.vue'
import AppButton from '@/components/AppButton.vue'

export default {
  name: 'App',
  components: { AppShell, AppButton }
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
- 局部注册的键名决定模板标签名；注册 `AppButton` 后写 `<AppButton>` 或 `<app-button>` 都可以，写错拼写不会报编译错误。
- 递归组件依赖 `name` 选项；没有 `name` 时模板里无法引用自身。
- 全局组件与局部组件同名时局部优先；排查「样式/行为不对」先看是否注册了同名全局组件。

## 项目落点

- `starters/vue2-project/src/main.js` 只做根实例创建与插件安装，业务组件保持局部注册。
- `starters/vue2-project/src/App.vue` 的 `components` 选项注册布局与通用组件，模板使用 kebab-case 标签。

## 自测

1. 全局注册与局部注册的适用场景？
2. DOM 模板里为什么推荐 kebab-case？
3. 递归组件为什么必须有 `name`？
