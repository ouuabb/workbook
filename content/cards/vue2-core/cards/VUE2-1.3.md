---
id: VUE2-1.3
title: class 与 style 绑定
series: 1
project_refs:
  - starters/vue2-project/src/components/AppShell.vue
  - starters/vue2-project/src/App.vue
coverage_level: referenced
verification: 阅读 AppShell.vue 的 :class 绑定；对照 Vue 2 文档「Class 与 Style 绑定」
---

# VUE2-1.3 class 与 style 绑定

## 概念

- `:class` 的结果与静态 `class` 合并；值可以是字符串、对象（键为类名、值为真值）或数组。
- 对象语法适合按状态切换：`{ active: isActive, disabled: loading }`。
- `:style` 接受对象或对象数组；属性名可用驼峰或短横线，Vue 2 自动补厂商前缀。
- 数组语法里可以混字符串与对象；嵌套数组会被展开。

## 最小示例

```vue
<template>
  <nav class="shell-nav" :class="navClass">
    <router-link
      v-for="item in items"
      :key="item.name"
      :to="item.to"
      class="shell-nav__link"
      :class="{ 'is-active': item.name === current }"
      :style="{ color: item.name === current ? themeColor : '' }"
    >
      {{ item.label }}
    </router-link>
  </nav>
</template>

<script>
export default {
  name: 'ShellNav',
  props: {
    current: { type: String, default: '' },
    themeColor: { type: String, default: '#2f6fed' }
  },
  data() {
    return {
      items: [
        { name: 'dashboard', label: '工作台', to: '/' },
        { name: 'history', label: '历史', to: '/history' }
      ]
    }
  },
  computed: {
    navClass() {
      return ['shell-nav--compact', { 'shell-nav--dark': this.current === 'history' }]
    }
  }
}
</script>
```

## 边界与常见错误

- 对象语法里的键是**类名**，不要写表达式：`{ isActive }` 会得到类名 `isActive`，应为 `{ 'is-active': isActive }`。
- 数组语法中的对象仍然是 class 对象，不是 style 对象，两者不能混。
- 内联 style 不要拼接整段字符串；用对象让 Vue 合并与更新。
- 静态 `class` 和 `:class` 可以共存，最终结果是两者合并，不会互相覆盖。

## 项目落点

- `starters/vue2-project/src/components/AppShell.vue` 用 `:class` 标记当前导航与折叠状态。
- `starters/vue2-project/src/App.vue` 在根节点上绑定主题 class（如 `theme-dark`）。

## 自测

1. `:class="{ active: isActive }"` 与 `:class="{ isActive }"` 的差别？
2. `:style="[baseStyle, overrideStyle]"` 时谁覆盖谁？
3. 静态 class 与动态 class 同时存在会怎样？

## 官方文档

- [Vue 2 指南：Class 与 Style 绑定](https://v2.cn.vuejs.org/v2/guide/class-and-style.html)
