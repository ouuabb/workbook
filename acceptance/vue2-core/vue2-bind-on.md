# 验收单：vue2-bind-on

- 练习：`vue2-core/stages/01-template/02-vue2-bind-on`
- 知识卡：VUE2-1.2 v-bind 与 v-on 的属性/事件绑定
- 验收版本：1

## 必过项

- [B1] `loading` 为 `true` 时“发送请求”按钮不可点击，`loading` 为 `false` 时按钮恢复可点；点击“切换 loading”会改变这一状态。
- [B2] “发送请求”按钮的 `title` 属性显示拼接出的 `sendTitle`（如“发送 GET 请求”），同时 DOM 上保留来自 `v-bind="buttonAttrs"` 的 `type="button"` 与 `data-role="send"`。
- [B3] 点击“发送请求”按钮，或让按钮获得焦点后按 Enter，页面“已点击：N 次”都会增加 1。

- [C1] 在 `src/App.vue` 中把 `disabled="loading"` 改为 `:disabled="loading"`，给按钮补 `:title="sendTitle"` 与 `@click="onSend"`、`@keyup.enter="onSend"`，在 `data` 中补 `sendTitle`，`onSend` 只让 `clicks` 加 1；不改 `buttonAttrs` 的值与 `loading` 初始值，不引入额外依赖。

## 理解题

- [U1] `disabled="loading"` 与 `:disabled="loading"` 的结果有什么不同？
  - 关键点：带冒号是 `v-bind`，属性值是表达式，随 `loading` 的布尔值动态切换；不带冒号是静态属性，属性值只是字符串 `"loading"`，而 `disabled` 是布尔属性，只要出现在元素上按钮就一直被禁用。
- [U2] `v-bind="buttonAttrs"` 这种对象语法做了什么？
  - 关键点：把对象里的每个键值对展开成元素上的属性绑定，这里对应 `type` 与 `data-role`；等价于逐项写 `:type`、`:data-role`，省去手写多个绑定。
- [U3] 同一个按钮同时写 `@click="onSend"` 与 `@keyup.enter="onSend"`，事件监听各自在什么操作下触发？
  - 关键点：`@click` 监听鼠标点击（按钮的 click 事件）；`@keyup.enter` 只在按键松开且按键是 Enter 时触发；两者都调用同一个 `onSend` 方法，所以都能让 `clicks` 加 1。

## 不检查

- 页面布局、配色、字体、按钮样式或额外装饰。
- 本练习没有要求的其他键盘修饰符、表单提交、组件拆分或额外依赖。
