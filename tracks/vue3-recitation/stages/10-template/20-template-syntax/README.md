# 模板语法

对应线上知识卡：[VUE3R-10.1 模板语法](https://cordis.234.wiki/cards/010be917-8ad4-4e9a-9f1e-d852c6483783)

## 目标

用插值、v-bind 和 v-on 把脚本数据写进模板，分清普通插值与 v-html、属性绑定与动态参数、不同事件写法以及组件事件的声明与 $attrs。

## 运行

在仓库根目录执行：

```bash
npm install --prefix tracks/vue3-recitation
npm run ex -- vue3-recitation template-syntax
```

只想换端口时加 `--port 5174`。

## 任务

1. 在 `src/App.vue` 的 TODO 1 完成插值区：用插值展示 `count`、`nullValue`、`undefinedValue`、`falseValue`；用普通插值展示 `rawHtml`，再用 `v-html` 把 `rawHtml` 渲染成 HTML 内容。
2. 在 TODO 2 给示例 div 绑定 `id="demo"`、对象形式的 `active` class、由 `size` 计算出的 fontSize 样式，以及整个 `boxAttrs` 对象；在 TODO 3 用动态参数把 `attrName` 对应的属性绑定为 `attrValue`。观察下方三个切换按钮，确认 class、样式和属性会随响应式数据变化。
3. 在 TODO 4 给四个按钮分别写方法引用、括号调用、带参调用、显式 `$event`；在 TODO 5 用对象语法把 `objectHandlers` 绑定到“对象监听”按钮。
4. 在 TODO 6 给“阻止跳转”链接加阻止默认跳转的点击监听，给“只触发一次”按钮加只触发一次的点击监听。在 TODO 8 给 `.stop` 嵌套点击区的外层 div 加点击监听记录 `parent`，给两个子按钮分别加带 `.stop` 和不带 `.stop` 的点击监听记录 `stop-child`、`child`；给 `.self` 点击区的外层 div 加只在事件目标是元素自身时触发的点击监听记录 `self-area`，给内部按钮加普通点击监听记录 `self-child`，观察事件是否冒泡以及是否只在自身触发。
5. 在 TODO 7 给 `AttrsChild` 绑定 `@ping`、`@unknown` 和 `data-extra="demo"`，观察子组件显示的 `$attrs` 键与点击“触发 ping”后的日志。

## 自检

- 页面初始可渲染且不抛错；插值区显示 count 为 0，nullValue、undefinedValue 后面为空白，falseValue 显示为 false；普通插值显示文本 `<strong>加粗文本</strong>`，v-html 区域显示加粗的“加粗文本”。
- class 数组示例同时具有 `counter` 和 `highlight` 两个类名；示例 div 的 `id` 为 `demo`，`title` 初始为提示，`data-role` 为 `demo`，页面初始字号为 18px。
- 点击“切换 active 与字号”后，示例 div 在带有和不带有 `active` 类之间切换，字号在 18px 和 22px 之间切换；点击“切换 title 属性”后 title 在“提示”和“已切换提示”之间切换；点击“切换动态属性值”后该 div 的 `data-dynamic` 属性在“动态属性值”和“已切换动态值”之间切换。
- 点击四个事件按钮后，日志依次出现 `event:click`、`value:undefined`、`value:5`、`event:click`；点击“对象监听”出现 `value:object`；点击“阻止跳转”出现 `value:prevent` 且地址栏 hash 不变；连续点击“只触发一次”只有第一次出现 `value:once`。
- 点击“子按钮（.stop）”只出现 `value:stop-child`、不出现 `value:parent`；点击“子按钮（无 .stop）”先后出现 `value:child` 和 `value:parent`，说明事件冒泡而 `.stop` 阻断冒泡。
- 点击 `.self` 区域的空白或边框出现 `value:self-area`；点击其中“子按钮（.self 不触发外层）”只出现 `value:self-child`、不出现 `value:self-area`，说明 `.self` 只在事件目标是元素自身时触发。
- 子组件 `$attrs` 键包含 `data-extra` 和 `onUnknown`，不包含 `onPing`；点击“触发 ping”后日志出现 `value:ping`。

## 理解题

做完后在 [理解题.md](理解题.md) 中用文字回答下面的问题；验收时会检查你的回答。

## 你可以先看

- 题目目录里的 `知识索引.md`，先背下本节的核心结论。
- `src/` 中的 `TODO` 注释和对应知识卡的正文。
