# v-bind 与 v-on 的属性/事件绑定

对应线上知识卡：[VUE2-1.2 v-bind 与 v-on 的属性/事件绑定](https://cordis.234.wiki/cards/44ae6cd5-bf59-43b5-8606-dc28f5ecb198)

## 目标

用 `v-bind`（含对象语法）绑定属性，用 `v-on` 绑定事件，并分清 `:disabled="false"` 与 `disabled="false"`。

## 涉及文件

- `src/App.vue`
- `src/main.js`
- `index.html`

## 运行

在仓库根目录执行：

```bash
npm install --prefix tracks/vue2-core
npm run ex -- vue2-core vue2-bind-on
```

只想换端口时加 `--port 5174`。

## 任务

1. 把按钮上的 `disabled="loading"` 改成 `:disabled="loading"`，再点“切换 loading”观察禁用状态。
2. 在 `data` 里补上 `sendTitle`（例如 `'发送 ' + method + ' 请求'`），并在按钮上用 `:title="sendTitle"` 绑定。
3. 实现 `onSend`：`clicks` 加 1；给按钮同时绑定 `@click="onSend"` 与 `@keyup.enter="onSend"`。

## 自检

- `loading` 为 `true` 时按钮不可点击，为 `false` 时按钮恢复可点。
- 鼠标悬停按钮时显示的是拼好的标题，`buttonAttrs` 里的 `data-role`、`type` 出现在 DOM 上。
- 点击按钮后页面上的“已点击”数字增加 1。

## 理解题

做完后用文字回答下面的问题，不需要写进代码；验收时会检查你的回答。

- [U1] `disabled="loading"` 与 `:disabled="loading"` 的结果有什么不同？
- [U2] `v-bind="buttonAttrs"` 这种对象语法做了什么？
- [U3] 同一个按钮同时写 `@click="onSend"` 与 `@keyup.enter="onSend"`，事件监听各自在什么操作下触发？

## 你可以先看

- `src/App.vue` 中的 `TODO` 注释。
- 对应知识卡的“最小示例”和“边界与常见错误”部分。
