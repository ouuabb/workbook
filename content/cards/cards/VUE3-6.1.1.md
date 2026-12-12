## 概念

模板 ref 是「模板到脚本」的官方通道：在元素或组件上写 `ref="名字"`，在 `<script setup>` 里用 `const 名字 = ref(null)` 接住，组件挂载后这个 ref 就指向真实的 DOM 元素或组件实例。

生命周期很明确：挂载完成时赋元素，元素被卸载或 `v-if` 切走时置回 `null`。所以它只在 `onMounted` 之后、且元素确实渲染时才可靠，`setup` 顶层读取必然是 `null`。

它不是数据源。模板决定 ref 指向哪个元素，脚本只能读取；给 `ref.value` 重新赋值不会替换界面上的元素，只会在下一次渲染时被模板覆盖。把它包在 `ref()` 里，是为了让脚本拿到「最新一次渲染的结果」。

定位是命令式操作：聚焦、滚动、测量尺寸、初始化需要真实 DOM 的第三方库、调用子组件方法。数据流仍应走 props / emit；模板 ref 适合「数据已经对，只差把 DOM 摆正」的场景。

## 最小示例

```vue
<script setup>
import { onMounted, ref } from 'vue'

const inputEl = ref(null)

onMounted(() => {
  inputEl.value?.focus()
})
</script>

<template>
  <input ref="inputEl" placeholder="我会自动获得焦点" />
</template>
```

## 边界与常见错误

- 在 `setup` 顶层直接读 `inputEl.value`：组件还没挂载，只能是 null。
- `v-if` 假分支里的 ref：元素没渲染，值为 null；条件变真后要等 `nextTick` 才有值。
- 同名 ref 用在 `v-for` 上：需要数组接住或改用函数 ref，否则只保留一个元素。
- 想通过 `inputEl.value = other` 换掉界面元素：模板下一次渲染会按自己的结构重写。
- 组件上的 ref 拿到的是实例，不是 DOM；默认还看不到子组件内部，需要 `defineExpose`。

## 项目落点

- 参考版 `starters/vue3-project/src/views/DashboardView.vue`：`const quickInput = ref(null)` 接到 `<AppInput ref="quickInput">`，`onMounted` 里 `quickInput.value?.$el?.focus()`——组件 ref 拿到实例，再经 `$el` 取根 DOM。
- 参考版 `starters/vue3-project/src/components/ResponsePanel.vue`：`const bodyEl = ref(null)` 绑定响应正文容器，用于滚动复位与高度测量。
- 练习版 `starters/vue3-project-exercises/src/components/KeyValueEditor.vue`：阶段 4（请求编辑与表单）引入行内 ref 数组，配合下一张卡取 DOM。
- Vue2 对照 `starters/vue2-project/src/views/SettingsDataView.vue`：`<input ref="importFile">` 配合 `this.$refs.importFile.click()`，写法不同、语义一致。

## 自测

1. 模板 ref 在什么时刻被赋值？
2. 为什么不能在 `setup` 顶层读它的值？
3. 组件上的 ref 与元素上的 ref 有什么区别？

<details>
<summary>参考答案</summary>

1. 组件挂载完成、元素真实渲染之后；卸载或切走时置为 null。
2. 此时还没渲染，模板里的 ref 从未被赋值。
3. 元素 ref 得到 HTMLElement；组件 ref 得到组件实例（`<script setup>` 下只能访问 `defineExpose` 暴露的内容）。

</details>