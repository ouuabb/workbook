## 概念

`ref` 返回的不是值本身，而是一个只有 `value` 访问器的对象。因此在脚本里读写一律走 `.value`：读 `draftName.value`，写 `draftName.value = 'x'`，连清空也要 `draftName.value = ''`。

这是有意的取舍：脚本中的 ref 永远保持对象身份，不会出现「有时是值、有时是盒子」的歧义；模板与 reactive 容器里的自动解包属于另外加的语法糖，规则分开记才不会互相污染。

排错时可以固定一问：这段代码写在脚本里还是模板里？脚本一律 `.value`，模板顶层一律不写。

## 最小示例

```vue
<script setup>
import { ref } from 'vue'

const draftName = ref('')

function load() {
  draftName.value = '公开 API 练习'
}

function reset() {
  draftName.value = ''
}
</script>

<template>
  <p>{{ draftName || '未命名集合' }}</p>
  <input v-model="draftName" />
</template>
```

## 边界与常见错误

- 直接给变量重新赋值：`draftName = 'x'` 在 `const` 下抛 `TypeError: Assignment to constant variable.`；改成 `let` 后不报错，但写的是局部绑定，盒子还在原处，模板不更新。
- 在事件回调或 `await` 之后漏写 `.value`：此时变量是 RefImpl，`draftName + 1` 得到字符串 `[object Object]1`，与期望的数字或字符串完全不同。
- 把 ref 直接交给 `JSON.stringify`：序列化出盒子的内部结构，写入 localStorage 后再读回来并不是原来的字符串。
- 解构 `const { value } = draftName`：拿到的是当前值快照，之后 `draftName.value` 再变，解构出的 `value` 不会跟着变。

## 项目落点

- vue3 参考版 `starters/vue3-project/src/views/CollectionDetailView.vue`：`function syncDraft()`（:266）里用 `draftName.value = collection.value?.name ?? ''`（:271）写值，而模板（:364）写 `<AppInput v-model="draftName" />` 由 v-model 负责读写 `.value`——同一个变量在脚本与模板里两套写法同屏对照。
- vue3 练习版 `starters/vue3-project-exercises/src/views/CollectionDetailView.vue`：阶段 3（集合 CRUD）以 `@todo`/`@card` 标注，要求补齐 `syncDraft` 与输入框接线，验收是改完名称切走再回来草稿仍在。
- vue2 对照 `starters/vue2-project/src/store/modules/history.js`：`state.entries` 是普通数组属性，`state.entries.push(entry)` 直接读写，没有 `.value`；Vue 2 在 state 初始化时递归 `Object.defineProperty` 建立访问器，值就是属性本身。

## 自测

1. 为什么模板里 `{{ draftName }}` 能拿到字符串，脚本里 `draftName` 却是对象？
2. `const name = draftName` 之后改 `name.value`，模板会更新吗？
3. `v-model` 绑在 ref 上时，谁负责 `.value`？

<details>
<summary>参考答案</summary>

1. 模板编译阶段对顶层 ref 做了自动解包，脚本没有这层处理，拿到的是 RefImpl 对象。
2. 会。`name` 与 `draftName` 指向同一个 ref 对象，改 `.value` 走的是同一套 getter/setter。
3. v-model 编译出的取/赋值表达式作用在模板作用域上，自动解包后再写入 `.value`，业务代码不用手写。

</details>