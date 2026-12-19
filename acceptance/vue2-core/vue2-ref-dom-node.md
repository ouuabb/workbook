# 验收单：vue2-ref-dom-node

- 练习：`vue2-core/stages/06-refs/39-vue2-ref-dom-node`
- 知识卡：VUE2-6.1 ref 获取 DOM 节点
- 验收版本：1

## 必过项

- [B1] 点击“全选”后文本域获得焦点，且其中文本被全选（选区覆盖整个文本域内容）。
- [B2] 点击“滚到底部”后文本域的 `scrollTop` 到达底部（接近最大可滚动位置）。
- [B3] 点击“统计字符”后，页面显示的数字与文本域当前 `value` 的长度一致；修改文本域内容后再次点击，统计结果同步变化。
- [C1] 只在 `src/App.vue` 的 `selectAll`、`scrollToBottom`、`showInfo` TODO 处，通过 `this.$refs.payload` 访问真实 DOM 节点完成聚焦/全选、滚动和长度统计；不改模板、`main.js` 和样式。

## 理解题

- [U1] 为什么在 `mounted` 之前访问 `this.$refs.payload` 拿不到元素？
  - 关键点：`ref` 在模板渲染并挂载到页面时才把 DOM 节点写入 `$refs`；`created`/`beforeMount` 阶段真实 DOM 尚未创建或未挂载，`$refs.payload` 为空/未定义；`mounted` 之后才能拿到。
- [U2] 在普通 DOM 元素上写 `ref` 与在组件标签上写 `ref`，`$refs` 里拿到的对象有什么不同？
  - 关键点：普通元素上拿到的是原生 DOM 节点，可直接调用 `focus()`、`select()` 和读写 `scrollTop` 等；组件标签上拿到的是子组件实例，可调用子组件方法或访问其数据。

## 不检查

- 页面布局、配色、字体、文本域和按钮样式。
- 文本域初始内容的具体行数或文案。
