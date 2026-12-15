---
id: VUE2-1.5
title: v-model 与表单控件
series: 1
project_refs:
  - starters/vue2-project/src/components/AppInput.vue
  - starters/vue2-project/src/components/KeyValueEditor.vue
  - starters/vue2-project/src/views/SettingsGeneralView.vue
coverage_level: referenced
verification: 在 SettingsGeneralView 修改主题下拉框，观察 v-model 绑定到 settings 模块的提交值
---

# VUE2-1.5 v-model 与表单控件

## 概念

- `v-model` 在表单元素上是语法糖：文本用 `:value` + `@input`，复选框用 `:checked` + `@change`，下拉用 `:value` + `@change`。
- 文本输入默认**不 trim**；`.trim`、`.number`、`.lazy` 是 Vue 2 提供的三个表单修饰符。
- 复选框绑定数组时，选中值会 push 进数组；绑定布尔时用单个 `true-value`/`false-value`。
- 单选按钮绑定同一个变量，`value` 决定选中项；`v-model` 会忽略 `value` 的初始值，以数据为准。

## 最小示例

```vue
<template>
  <form @submit.prevent="save">
    <label>
      名称
      <input v-model.trim="form.name" type="text" placeholder="集合名称" />
    </label>
    <label>
      超时（毫秒）
      <input v-model.number="form.timeout" type="number" min="0" />
    </label>
    <label>
      方法
      <select v-model="form.method">
        <option value="GET">GET</option>
        <option value="POST">POST</option>
      </select>
    </label>
    <label>
      <input v-model="form.followRedirect" type="checkbox" />
      跟随重定向
    </label>
    <button type="submit">保存</button>
  </form>
</template>

<script>
export default {
  name: 'RequestSettingsForm',
  data() {
    return {
      form: { name: '', timeout: 30000, method: 'GET', followRedirect: true }
    }
  },
  methods: {
    save() {
      this.$emit('save', { ...this.form })
    }
  }
}
</script>
```

## 边界与常见错误

- `v-model` 不能直接绑 prop；子组件里要 `props: ['value']` + `$emit('input', val)`，见 VUE2-4.6。
- `.number` 在输入无法转数字时返回原字符串，不要假设一定是 number。
- 多选框绑定到非数组会得到布尔值，绑定到数组才会收集多个值。
- 表单提交用 `@submit.prevent`，不要同时在 handler 里 `return false` 期待阻止默认行为。

## 项目落点

- `starters/vue2-project/src/components/AppInput.vue` 封装了文本输入与错误提示。
- `starters/vue2-project/src/components/KeyValueEditor.vue` 用 `v-model` 编辑请求头/参数的键值对。
- `starters/vue2-project/src/views/SettingsGeneralView.vue` 用 `v-model` 绑定主题、密度与超时设置。

## 自测

1. 文本输入的 `v-model` 展开成哪两个绑定？
2. `.number` 修饰符在输入 `abc` 时得到什么？
3. 复选框 `v-model` 绑定数组与布尔值的行为差异？

## 官方文档

- [Vue 2 指南：表单输入绑定](https://v2.cn.vuejs.org/v2/guide/forms.html)
