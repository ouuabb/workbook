# 验收单：vue2-events-modifiers

- 练习：`vue2-core/stages/01-template/06-vue2-events-modifiers`
- 知识卡：VUE2-1.6 事件处理与修饰符
- 验收版本：1

## 必过项

- [B1] 在输入框输入关键词后按 Enter，下方 `submitted` 数组追加当前关键词（去首尾空格，空字符串可忽略）；按 Esc 后输入框清空。
- [B2] 多次点击“提交”按钮时 `onceCount` 始终只增加 1（`once` 生效），但表单仍会继续提交，`submitted` 继续追加新关键词。
- [B3] 点击“内层按钮”时只有 `inner` 增加、`outer` 不变（`.stop` 阻止冒泡）；点击外层区域时 `outer` 增加。

- [C1] 在 `src/App.vue` 中给输入框加 `@keyup.enter="submit"` 与 `@keyup.esc="reset"`，给提交按钮加 `@click.once="trackOnce"`，给内层按钮加 `.stop`，`submit()` 只把 `keyword.trim()` 追加到 `submitted`（空字符串可忽略）；保留 `@submit.prevent` 与 `data` 初值，不引入额外依赖。

## 理解题

- [U1] `.prevent`、`.stop`、`.once` 三个事件修饰符分别解决什么问题？
  - 关键点：`.prevent` 调用 `preventDefault()` 阻止默认行为（如表单提交刷新页面）；`.stop` 调用 `stopPropagation()` 阻止事件冒泡；`.once` 让该事件监听器最多触发一次。
- [U2] 为什么按钮加了 `@click.once="trackOnce"` 后，多次点击仍然会提交表单？
  - 关键点：`.once` 只限制 `trackOnce` 这一个监听器执行一次，不取消事件默认行为；按钮是 `type="submit"`，每次点击仍会触发表单的 `submit` 事件并调用 `submit()`；要阻止默认行为需要 `.prevent` 或把按钮改为 `type="button"`。
- [U3] 为什么内层按钮的点击会同时让 `outer` 和 `inner` 增加，加 `.stop` 后只有 `inner` 增加？
  - 关键点：点击事件从内层元素向上冒泡，外层 div 的 `@click` 也会被触发；`.stop` 在内层按钮上停止冒泡，外层监听器收不到该事件。

## 不检查

- 页面布局、配色、字体、按钮样式或额外装饰。
- 本练习没有要求的其他按键修饰符、事件修饰符组合、组件事件或额外依赖。
