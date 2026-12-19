# 验收单：v3-bind-and-on

- 练习：`vue3-core/stages/10-template-and-sfc/77-v3-bind-and-on`
- 知识卡：VUE3-10.1.2 v-bind 与 v-on
- 验收版本：1

## 必过项

- [B1] 点击链接时地址栏不发生跳转，`count` 增加 1，`lastEvent` 显示 `click`；链接最终的 `href` 为 `/history`。
- [B2] `count > 0` 时链接带有 `active` 类并呈现加粗高亮；`count` 回到 0 时该高亮消失。
- [B3] 初始时重置按钮处于禁用状态；点击链接后重置按钮变为可点；点击重置后 `count` 回到 0、按钮重新禁用。
- [C1] 只在 `src/App.vue` 模板 TODO 处补全绑定（`:href="target"`、`:class="{ active: count > 0 }"`、`@click.prevent="open"`、`:disabled="count === 0"`、`@click="count = 0"`），并在 `open(event)` 中写入 `lastEvent` 与让 `count` 加 1；不修改 `<script setup>` 中 `count`、`target` 的初始值与样式。

## 理解题

- [U1] `@click="open"` 与 `@click="open()"` 在接收事件对象时有什么区别？
  - 关键点：绑定方法名时 Vue 会自动把事件对象作为参数传入；写成 `open()` 是内联调用表达式，不传事件对象，`event` 为 `undefined`（需要用 `$event` 显式传入）。
- [U2] `:disabled` 与直接写 `disabled` 有什么区别？
  - 关键点：`:disabled` 动态绑定表达式，按布尔值随状态切换禁用；直接写 `disabled` 是静态属性，按钮始终禁用。

## 不检查

- 页面布局、配色、字体和链接的额外样式值。
- 练习没有要求的重置时清理 `lastEvent` 等其他状态（任务与源码只要求 `@click="count = 0"`）。
