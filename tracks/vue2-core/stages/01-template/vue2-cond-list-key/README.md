# 条件渲染、列表渲染与 key

对应线上知识卡：[VUE2-1.4 条件渲染、列表渲染与 key](https://cordis.234.wiki/cards/efa720d3-9d28-44ec-bd6f-c4c49bce71c7)

## 目标

组合 `v-if` / `v-else-if` / `v-else` 与 `v-for` + `:key`，理解为什么列表 key 要用稳定唯一值。

## 涉及文件

- `src/App.vue`
- `src/main.js`
- `index.html`

## 运行

在仓库根目录执行：

```bash
npm install --prefix tracks/vue2-core
npm run ex -- vue2-core vue2-cond-list-key
```

只想换端口时加 `--port 5174`。

## 任务

1. 列表当前用 `:key="index"`；改成 `:key="request.id"`。
2. 在 `loading` 分支和列表之间补一个空态分支：`<p v-else-if="!requests.length">还没有请求</p>`。
3. 删除第一项后再删除一项，观察列表与输入框内容是否错位，解释为什么不能用 index 当 key。

## 自检

- 点击“清空列表”后显示“还没有请求”，而不是空的 `<ul>`。
- `loading` 为 `true` 时显示“加载中…”，列表与空态都不渲染。
- 删除中间项后，剩余项序号重新从 1 开始，内容没有串行。

## 理解题

做完后用文字回答下面的问题，不需要写进代码；验收时会检查你的回答。

- [U1] 列表渲染为什么不能用 `index` 作为 `key`，而要用稳定的唯一值？
- [U2] `v-if` / `v-else-if` / `v-else` 连在一起时，页面如何决定渲染哪一个分支？
- [U3] 为什么“清空列表”后如果没有空态分支，页面会显示成空的 `<ul>`？

## 你可以先看

- `src/App.vue` 中的 `TODO` 注释。
- 对应知识卡的“最小示例”和“边界与常见错误”部分。
