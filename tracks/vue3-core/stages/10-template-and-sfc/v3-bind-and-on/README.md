# v-bind 与 v-on

对应线上知识卡：[VUE3-10.1.2 v-bind 与 v-on](https://cordis.234.wiki/cards/66eeeb27-a468-4091-a7f5-67780cff9b00)

## 目标

在 `src/App.vue` 中使用 `:` 绑定属性与 class，使用 `@` 监听事件并体会 `.prevent`、事件对象与布尔属性的正确写法。

## 运行

在仓库根目录执行：

```bash
npm install --prefix tracks/vue3-core
npm run ex -- vue3-core v3-bind-and-on
```

只想换端口时加 `--port 5174`。

## 任务

1. 给链接绑定 `:href="target"`，并用 `:class="{ active: count > 0 }"` 切换高亮。
2. 用 `@click.prevent="open"` 监听链接点击；在 `open(event)` 中把 `event.type` 写入 `lastEvent` 并让 `count` 加 `1`。
3. 给重置按钮绑定 `:disabled="count === 0"`，并用 `@click="count = 0"` 清零。
4. 不改 `<script setup>` 中的 `count`、`target` 初始值与样式。

## 自检

- 点击链接时地址栏不跳到 `#`，`count` 增加，`lastEvent` 显示 `click`。
- `count > 0` 时链接加粗（`active` 类生效），`count` 回到 `0` 时高亮消失。
- 初始时重置按钮禁用；点击过一次后按钮可点，点击后 `count` 回到 `0`，链接高亮消失、重置按钮重新禁用。

## 理解题

做完后用文字回答下面的问题，不需要写进代码；验收时会检查你的回答。

- [U1] `@click="open"` 与 `@click="open()"` 在接收事件对象时有什么区别？
- [U2] `:disabled` 与直接写 `disabled` 有什么区别？

## 你可以先看

- `src/App.vue` 的 `TODO` 注释。
- 对应知识卡的“最小示例”和“边界与常见错误”部分。
