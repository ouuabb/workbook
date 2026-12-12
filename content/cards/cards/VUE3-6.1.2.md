## 概念

当 `ref` 写在原生元素上，挂载后得到的是 `HTMLElement` 本身，可以直接调用浏览器 API：`focus()`、`scrollTop`、`scrollIntoView()`、`getBoundingClientRect()`、`offsetHeight`。

安全用法集中在三类：聚焦、滚动、测量。它们只影响「视图位置」和「读到的尺寸」，不参与数据状态，所以不会和响应式系统打架。

不要用 DOM API 去改 Vue 已经托管的东西——`class`、`style`、`textContent`、`innerHTML`。下一次渲染会用虚拟 DOM 覆盖它们，视图与状态随即不一致；`innerHTML` 还额外带来 XSS 风险。

读布局要等更新完成：首屏在 `onMounted` 后，数据变化后要 `await nextTick()` 或放进 `watch(..., { flush: 'post' })`。另外 `offsetWidth` 这类读取会强制浏览器回流，别在循环里反复读，先存到局部变量。

## 最小示例

```vue
<script setup>
import { nextTick, ref } from 'vue'

const listEl = ref(null)
const items = ref([1, 2, 3])

async function grow() {
  items.value.push(items.value.length + 1)
  await nextTick()
  const el = listEl.value
  el.scrollTop = el.scrollHeight // 滚到最新一行
}
</script>

<template>
  <button @click="grow">加一行并滚到底</button>
  <ul ref="listEl" style="height: 80px; overflow: auto">
    <li v-for="i in items" :key="i">第 {{ i }} 行</li>
  </ul>
</template>
```

## 边界与常见错误

- `v-show` 隐藏元素时读 `offsetHeight` 得到 0：元素在文档里但 `display: none`，没有布局尺寸。
- 在 `watch` 默认（pre）回调里读尺寸：DOM 还是旧的，读到上一轮的值。
- 把 `HTMLElement` 放进 `reactive()`：被 Proxy 包裹，身份比较和性能都出问题，应使用 `shallowRef` 或 `markRaw`。
- 元素被 `v-if` 移除后继续使用旧引用：`focus()` 之类调用无效甚至抛错。
- 用 `innerHTML` 拼内容：与模板渲染冲突，且用户输入未转义时有注入风险。

## 项目落点

- 参考版 `starters/vue3-project/src/components/ResponsePanel.vue`：`bodyEl` 指向响应正文容器，`bodyEl.value.scrollTop = 0` 在换响应时复位滚动位置。
- 参考版 `starters/vue3-project/src/components/KeyValueEditor.vue`：每行输入框通过 `rowInputs` 保存 DOM 引用，新增行后聚焦最后一个输入。
- 练习版 `starters/vue3-project-exercises/src/components/ResponsePanel.vue`：阶段 5（发送与响应）补滚动与测量。
- Vue2 对照 `starters/vue2-project/src/components/ResponsePanel.vue`：`this.$refs.bodyPre` 取 `<pre>` 元素，读写 `scrollTop` 前先判空。

## 自测

1. 元素上的模板 ref 得到什么对象？能调用哪些 API？
2. 为什么数据变化后不能立刻读元素的尺寸？
3. 为什么不建议用 DOM API 改 class 和文本内容？

<details>
<summary>参考答案</summary>

1. 得到 `HTMLElement`，可调用 `focus()`、读写 `scrollTop`、`getBoundingClientRect()` 等浏览器 API。
2. Vue 的 DOM 更新是异步批处理的，同步读取时还是旧 DOM。
3. Vue 下次渲染会按虚拟 DOM 覆盖手动修改，造成视图与状态不一致。

</details>