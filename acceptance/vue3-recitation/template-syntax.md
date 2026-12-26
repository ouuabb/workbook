# 验收单：template-syntax

- 练习：`vue3-recitation/stages/10-template/20-template-syntax`
- 知识卡：VUE3R-10.1 模板语法
- 验收版本：1

## 必过项

- [B1] TODO 1 真正写入插值：count 渲染为 0，nullValue、undefinedValue 渲染为空白，falseValue 渲染为文本 false；普通插值把 `rawHtml` 转义为文本 `<strong>加粗文本</strong>`，v-html 区域渲染出加粗文本。
- [B2] TODO 2、TODO 3 完成：class 数组示例带 `counter` 和 `highlight`；示例 div 的 id 为 `demo`，`title` 初值为提示，`data-role` 为 `demo`，字体大小初值为 18px；点击“切换 active 与字号”“切换 title 属性”“切换动态属性值”后 class、fontSize、title、data-dynamic 属性都实际变化，说明绑定读取的是响应式数据而不是静态硬编码。
- [B3] TODO 4、TODO 5 完成：四个事件按钮点击后日志依次出现 `event:click`、`value:undefined`、`value:5`、`event:click`；点击“对象监听”出现 `value:object`。
- [B4] TODO 6 完成：点击“阻止跳转”日志出现 `value:prevent` 且页面 hash 不变；连续点击“只触发一次”只在第一次出现 `value:once`。
- [B5] TODO 7 完成：子组件 `$attrs` 键包含 `data-extra` 和 `onUnknown`，不包含 `onPing`；点击“触发 ping”日志出现 `value:ping`。
- [B6] TODO 8 完成：点击“子按钮（.stop）”只出现 `value:stop-child`、不出现 `value:parent`；点击“子按钮（无 .stop）”先后出现 `value:child` 和 `value:parent`；点击 `.self` 区域空白或边框出现 `value:self-area`，点击内部按钮只出现 `value:self-child`、不出现 `value:self-area`，说明 `.stop` 阻止冒泡而 `.self` 只在事件目标是元素自身时触发。
- [C1] 只修改 `src/App.vue` 中 TODO 1–8 覆盖的模板绑定，保留脚本数据、`src/AttrsChild.vue`、入口和样式；不引入额外依赖或新文件。
- [C2] 页面初始可渲染且不抛错。

## 理解题

- [U1] 插值只接受表达式还是也能写语句？null、undefined、false 分别渲染成什么？普通插值和 v-html 在 HTML 转义上有什么区别？
  - 关键点：插值只接受表达式，不接受语句（if、for 等语句不能写进插值）；null 和 undefined 渲染为空字符串，false 渲染为字符串 "false"；普通插值默认转义 HTML，v-html 按原样 HTML 渲染。
- [U2] `@click="save"`、`@click="save()"`、`@click="save(id)"` 和 `@click="save($event)"` 分别把什么传给 save？
  - 关键点：`save` 把事件对象传给 save；`save()` 立即无参调用；`save(id)` 只传 id；`save($event)` 显式传事件对象。
- [U3] `.prevent`、`.stop`、`.once`、`.self` 分别改写什么行为？
  - 关键点：`.prevent` 阻止默认行为，`.stop` 阻止事件冒泡，`.once` 只触发一次，`.self` 只在事件目标是元素自身时触发处理。
- [U4] class 和 style 的对象写法、数组写法有什么不同？v-bind 绑定整个对象和动态参数分别解决什么问题？为什么属性值里直接写双大括号不生效？
  - 关键点：对象写法按键值是否真值启用，数组写法组合多个 class/style；v-bind 整个对象一次绑定多个属性，动态参数用变量决定属性名；属性绑定必须走 v-bind，属性值里的双大括号不会被当作插值，因此直接写在属性值里不生效。
- [U5] 组件上的 @ 监听和 $attrs 是什么关系？为什么声明过的事件监听不会出现在 $attrs 里？
  - 关键点：父组件在子组件上写的 @ 监听声明过的事件时子组件通过 emit 触发；未声明的事件监听会作为 attrs 落入 $attrs，已声明的事件监听由 emits 消费，因此不出现在 $attrs 中。

## 不检查

- 页面布局、配色、字体和额外装饰。
- 本练习没有要求的其他功能、路由或依赖。
