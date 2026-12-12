## 概念

`nextTick` 把回调推迟到「本轮 DOM 更新完成之后」执行，并返回 Promise。数据刚改完时同步读 DOM 拿到的是旧值，`await nextTick()` 之后才是新值。

原因在于 Vue 的更新是异步批处理的：同一个 tick 内多次修改会合并成一次渲染，更新被排进微任务队列。`nextTick` 就是排在这批更新之后的回调。

典型场景：追加列表后聚焦新行的输入框、打开弹窗后把焦点移进去、按新内容测量高度、滚动到底部。凡是「数据已改，但元素还没渲染出来」的时刻，都需要它。

它只保证 DOM 更新，不保证异步数据到了；也不要拿它当 `setTimeout` 用——它是微任务，早于下一个宏任务，也早于浏览器重绘。在 `onMounted`、`watch` 的 `flush: 'post'`、`updated` 里 DOM 已经是最新的，不需要再包一层。

## 最小示例

```vue
<script setup>
import { nextTick, ref } from 'vue'

const rows = ref([{ id: 1, text: '' }])
const inputs = new Map()

function setInput(id, el) {
  if (el) inputs.set(id, el)
  else inputs.delete(id)
}

async function addRow() {
  rows.value.push({ id: rows.value.length + 1, text: '' })
  await nextTick() // 等新行渲染出来
  inputs.get(rows.value.at(-1).id)?.focus()
}
</script>

<template>
  <button @click="addRow">加一行</button>
  <div v-for="row in rows" :key="row.id">
    <input :ref="(el) => setInput(row.id, el)" v-model="row.text" />
  </div>
</template>
```

## 边界与常见错误

- 改完数据立刻读 `offsetHeight`：拿到旧布局，必须等 `nextTick`。
- `nextTick` 期间元素被 `v-if` 移除了：回调里 ref 是 null，要判空。
- 在 `nextTick` 回调里继续改数据：再排一轮渲染，容易成环。
- 以为 `nextTick` 会等接口返回：它只等 DOM 更新，异步数据要用 Promise 显式等待。
- 组件已卸载后微任务照常执行：回调里访问状态会触发「更新已卸载组件」告警。

## 项目落点

- 参考版 `starters/vue3-project/src/components/KeyValueEditor.vue`：`addRow()` 里先 `commit([...])` 追加行，再 `await nextTick()`，最后 `rowInputs.get(len - 1)?.focus()` 聚焦新行。
- 参考版 `starters/vue3-project/src/components/ResponsePanel.vue`：`scrollToTopAfterUpdate` 先 `await nextTick()` 再滚动，保证读到的是新内容的高度。
- 练习版 `starters/vue3-project-exercises/src/components/KeyValueEditor.vue`：阶段 4（请求编辑与表单）实现「回车新增一行并聚焦」。
- Vue2 对照 `starters/vue2-project/src/components/ResponsePanel.vue`：`this.$nextTick(() => { const pre = this.$refs.bodyPre; if (pre) pre.scrollTop = 0 })`，同样是等 DOM 再操作。

## 自测

1. `nextTick` 的回调在什么时机执行？
2. 为什么改完数据马上读 DOM 会拿到旧值？
3. `nextTick` 能替代 `setTimeout` 吗？

<details>
<summary>参考答案</summary>

1. 本轮响应式更新完成、DOM 已打补丁之后，以微任务形式执行。
2. Vue 批量异步更新，渲染还没发生，DOM 仍是上一次的结果。
3. 不能。它是微任务，不处理延迟计时；语义是「等 DOM 更新」而不是「等一段时间」。

</details>