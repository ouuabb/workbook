# VUE2-6.1 ref 获取 DOM 节点

对应线上知识卡：[VUE2-6.1 ref 获取 DOM 节点](https://cordis.234.wiki/cards/0073ae68-f552-4b56-bcb6-ea30cfb1ae57)

## 目标

在普通 DOM 元素上使用 `ref`，通过 `$refs` 调用原生 DOM 能力（聚焦、选中、滚动、读取尺寸）。

## 运行

在仓库根目录执行：

```bash
npm install --prefix tracks/vue2-core
npm run ex -- vue2-core vue2-ref-dom-node
```

只想换端口时加 `--port 5174`。首次运行前先安装一次依赖。

## 任务

1. 在 `App.vue` 的 `selectAll` 中通过 `this.$refs.payload` 聚焦并选中文本域全部内容。
2. 在 `scrollToBottom` 中让文本域滚动到底部，在 `showInfo` 中把当前字符数写入 `note`。
3. 运行后分别点击三个按钮，确认选中、滚动和字符数提示都生效。
4. 思考：为什么在 `mounted` 之前访问 `$refs.payload` 拿不到元素？把结论写在注释里。

## 自检

- 点击“全选”后文本域内容被选中且获得焦点。
- 点击“滚到底部”后文本域滚动条位于最底端。
- 点击“统计字符”后字符数与文本域当前值一致。

## 理解题

做完后用文字回答下面的问题，不需要写进代码；验收时会检查你的回答。

- [U1] 为什么在 `mounted` 之前访问 `this.$refs.payload` 拿不到元素？
- [U2] 在普通 DOM 元素上写 `ref` 与在组件标签上写 `ref`，`$refs` 里拿到的对象有什么不同？

## 你可以先看

- `src/App.vue`
