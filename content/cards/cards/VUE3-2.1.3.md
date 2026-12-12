## 概念

模板里访问顶层 ref 时会自动取 `.value`：`{{ count }}`、`v-model="keyword"`、`@click="count++"` 全都不写 `.value`，读到的就是盒子里的值。

机制是渲染上下文这一层做的：`<script setup>` 暴露的绑定被包成 `proxyRefs`，编译出的渲染函数再对顶层变量做 `unref`。所以解包发生在「模板顶层变量」这一层，而不是在数据本身。

范围要记清：`items[0]`、`form.count`、函数返回对象里的 ref 都不是顶层绑定，不在解包范围内，模板里仍要写 `.value`。

## 最小示例

```vue
<script setup>
import { ref } from 'vue'

const keyword = ref('')
const count = ref(0)

function clear() {
  keyword.value = ''
  count.value += 1
}
</script>

<template>
  <input v-model="keyword" />
  <p>{{ keyword }} / {{ count }}</p>
  <button @click="clear">清空</button>
</template>
```

## 边界与常见错误

- 在模板里多写一层 `.value`：`{{ count.value }}` 先把 ref 解包成数字，再对数字取 `.value`，结果是 `undefined`，页面空白且不报错。
- 以为解包对数组元素也生效：`reactive({ items: [ref(1)] })` 的 `items[0]` 仍是 ref，模板写 `{{ items[0] }}` 会渲染成 `[object Object]`，得写 `items[0].value`。
- 在 `v-model` 上写 `.value`：`v-model="count.value"` 编译后对数字赋值，报 `TypeError: Cannot create property 'value' on number '0'`。
- 把「模板解包」当成知识写进脚本：`console.log(count)` 打印的是 RefImpl 对象，解包只存在于模板与渲染上下文。

## 项目落点

- vue3 参考版 `starters/vue3-project/src/views/CollectionDetailView.vue`：模板（:345）写 `{{ draftName || '未命名集合' }}`、模板（:364）写 `<AppInput v-model="draftName" />`，都不带 `.value`；而脚本（:271）仍是 `draftName.value = ...`。
- vue3 练习版 `starters/vue3-project-exercises/src/views/CollectionDetailView.vue`：阶段 3（集合 CRUD）以 `@todo`/`@card` 标注，要求把标题与输入框接到 `draftName` 且不加 `.value`，验收是输入即时反映到标题。
- vue2 对照 `starters/vue2-project/src/views/DashboardView.vue`：模板直接写 `{{ count }}`，`data()` 返回的属性本身就是渲染上下文里的值，不存在「模板解包、脚本 `.value`」两套规则。

## 自测

1. 模板里 `{{ count }}` 与脚本里 `count` 为什么类型不同？
2. 什么情况下模板里仍要写 `.value`？
3. `v-model="count.value"` 会怎样？

<details>
<summary>参考答案</summary>

1. 渲染上下文对顶层 ref 做了自动解包，脚本没有这层处理，拿到的是 RefImpl 对象。
2. ref 不是顶层绑定时，例如对象属性、数组元素、函数返回对象里的 ref，需要显式 `.value`。
3. 模板先解包得到数字，赋值时对数字设置 `value` 属性，抛出 `TypeError: Cannot create property 'value' on number`。

</details>