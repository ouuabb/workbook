## 概念

可写 computed 形如 `computed({ get, set })`：get 负责派生，set 把写入翻译成对源状态的修改。它适合「同一份数据，编辑界面用另一种单位」这类映射。

v-model 绑到可写 computed 时，输入先经过 set 写回源 ref，get 随即重算，输入框回显换算后的值。

只有既读又写同一派生值时才有必要。只读场景不要加 set，加了会让数据来源变含糊。

## 最小示例

```vue
<script setup>
import { computed, ref } from 'vue'

const timeoutMs = ref(5000)

const timeoutSeconds = computed({
  get: () => timeoutMs.value / 1000,
  set: (seconds) => {
    timeoutMs.value = Math.max(1, Math.round(seconds)) * 1000
  },
})
</script>

<template>
  <label>
    超时
    <input v-model.number="timeoutSeconds" type="number" min="1" />
    秒（{{ timeoutMs }} ms）
  </label>
  <button @click="timeoutSeconds = 30">设为 30 秒</button>
</template>
```

## 边界与常见错误

- 只给 get：`computed(() => count.value * 2).value = 10` 抛 `Write operation failed: computed value is readonly`。
- set 里忘了写源：输入框会立刻弹回原值，看起来像「输入无效」，其实是写入被丢弃。
- 换算做两遍：模板加了 `.number` 又在 set 里 `Number()`，再乘 1000，遇到小数出现回显抖动（5300ms 显示成 5 秒）。
- set 里改自身：`set: (v) => (timeoutSeconds.value = v)` 触发 `Maximum recursive updates exceeded`。
- 把可写 computed 当共享状态用：多个组件各写各的，set 语义分散，数据流向难追，应把换算收进 store 的 action。

## 项目落点

- vue3 参考版 `starters/vue3-project/src/views/SettingsGeneralView.vue`：`const timeoutSeconds = computed({ get: ..., set: ... })`（:169），模板用 `v-model.number="timeoutSeconds"` 绑定秒，底层仍以毫秒存。
- vue3 练习版 `starters/vue3-project-exercises/src/views/SettingsGeneralView.vue`：阶段 10（设置与数据）的 `@todo` 要求实现可写 computed 完成秒/毫秒换算，验收是输入 3 秒后 store 里为 3000、刷新页面仍为 3000。
- vue2 对照 `starters/vue2-project/src/views/SettingsGeneralView.vue`：`timeoutModel` 用 `{ get() { return this.timeoutMs / 1000 }, set(v) { this.$store.commit('settings/setTimeout', v * 1000) } }`（:266），Vue 2 的 computed 同样支持 get/set。

## 自测

1. 可写 computed 的 set 负责什么？
2. 为什么 v-model 能绑在 computed 上？
3. 只读 computed 被赋值会怎样？

<details>
<summary>参考答案</summary>

1. 把外部写入翻译成对源状态的修改，本身不存值。
2. v-model 本质是「读 value + 写 input 事件」，get 提供读取，set 承接写入。
3. 抛 `Write operation failed: computed value is readonly`，因为它是只读 ref。

</details>