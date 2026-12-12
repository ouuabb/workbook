## 概念

第一条判据看形状：只有一个值，用 ref；一组互相关联的字段，用 reactive。

第二条判据看是否需要整体替换。需要 `entries.value = 新数据` 这种整份换掉的，用 ref，因为 `.value` 的 setter 会派发更新；reactive 重赋值会断链（见 2.2.5）。

第三条判据看传递：reactive 的代理可以直接跨文件、跨 hook 传，接收方拿到的是同一个可变引用；只传单个字段时 ref 更自然。

实践中两者混用是常态：ref 管列表与原始值，reactive 管表单与筛选条件集合。

## 最小示例

```vue
<script setup>
import { reactive, ref } from 'vue'

const entries = ref([]) // 需要整体替换
const filters = reactive({ keyword: '', onlyFailed: false })

function apply(data) {
  entries.value = data.filter((item) =>
    filters.keyword ? item.url.includes(filters.keyword) : true
  )
}
</script>

<template>
  <input v-model="filters.keyword" placeholder="按 url 过滤" />
  <label><input v-model="filters.onlyFailed" type="checkbox" /> 只看失败</label>
  <p>{{ entries.length }} 条</p>
</template>
```

## 边界与常见错误

- 用 reactive 装列表又想整体替换：`entries = filtered` 之后列表冻结，只能改成 `entries.splice(0, entries.length, ...filtered)`。
- 用 ref 装字段组：`const filters = ref({ keyword: '' })` 在模板里能自动解包，脚本里却处处 `.value.keyword`，漏一个就静默失效。
- 双层容器：`ref(reactive({...}))`、`reactive({ r: ref(0) })` 都能跑，但解包层级与 toRefs 组合后极易数错，收益为零，属于混用反例。
- 把 reactive 传进子组件当 v-model：子组件直接改父对象能生效，但耦合被隐藏；要可读性更好，就在父级用 computed 提供 get/set。

## 项目落点

- vue3 参考版 `starters/vue3-project/src/stores/history.js`：`const entries = ref([])`（:70）因为历史列表要整份替换与清空；`const filters = reactive({...})`（:73）把几个筛选字段收在一起，两者各取所长。
- vue3 练习版 `starters/vue3-project-exercises/src/stores/history.js`：阶段 6（历史与重放）的 `@todo` 要求新增筛选条件用 reactive、列表用 ref，验收是清空历史后计数归零而筛选条件保留。
- vue2 对照 `starters/vue2-project/src/mixins/requestRunner.js`：Vue 2 没有这道选择题，所有状态都写在 `data()` 里，列表与筛选字段平级声明，刷新靠 `this.entries = next`；选择困难是 ref 与 reactive 并存之后才出现的。

## 自测

1. 两个最实用的判断依据是什么？
2. 为什么列表常常配 ref？
3. `ref(reactive({...}))` 有什么不好？

<details>
<summary>参考答案</summary>

1. 单个值或需要整体替换 → ref；一组互相关联的字段 → reactive。
2. 列表常被整份替换、清空或重置，ref 的 `.value` setter 能稳定派发；reactive 重赋值会断掉依赖。
3. 双层容器增加解包层级，脚本里 `.value.xxx` 与 toRefs、解构组合时极易出错，且没有带来任何能力。

</details>