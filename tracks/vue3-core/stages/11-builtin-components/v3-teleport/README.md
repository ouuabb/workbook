# Teleport 是什么

对应线上知识卡：[VUE3-11.1.1 Teleport 是什么](https://cordis.234.wiki/cards/7c64d7ee-eb07-457a-b7eb-ea4e8a99a01b)

## 目标

用 `Teleport` 把弹窗的真实 DOM 传送到 `#modal-root`，同时保留组件内的开关状态、事件与逻辑父子关系。

## 运行

在仓库根目录执行：

```bash
npm install --prefix tracks/vue3-core
npm run ex -- vue3-core v3-teleport
```

只想换端口时加 `--port 5174`。

## 任务

1. 打开 `src/App.vue`，找到 TODO。
2. 用 `<Teleport to="#modal-root">` 包裹现有的 `v-if="showModal"` 弹窗。
3. 保留 `v-if`、打开/关闭按钮和 `showModal` 状态；不要修改 `index.html` 里的 `#modal-root`。

## 自检

- 点击“打开弹窗”，弹窗出现，状态显示“已打开”。
- 在浏览器开发者工具的 Elements 中检查 `.modal-overlay` 的父元素是 `#modal-root`，不是 `#app` 的子元素。
- 点击弹窗内“关闭”，弹窗消失，`#modal-root` 内为空。
- 打开按钮与关闭按钮的事件仍正常，打开/关闭按钮留在 `#app` 内。

## 理解题

做完后用文字回答下面的问题，不需要写进代码；验收时会检查你的回答。

- [U1] Teleport 改变的是真实 DOM 位置还是组件的逻辑父子关系？
- [U2] `disabled` 分别为 `true`、`false` 时，Teleport 的内容渲染在哪里？
- [U3] `defer` 在什么时序场景下有用？目标节点需要满足什么条件？

## 你可以先看

- `src/App.vue` 的 `TODO`。
- `index.html` 中的 `#modal-root`。
