# 验收单：vue2-interpolation-text

- 练习：`vue2-core/stages/01-template/01-vue2-interpolation-text`
- 知识卡：VUE2-1.1 插值表达式与文本输出
- 验收版本：1

## 必过项

- [B1] 点击“查看文档”链接会跳转到 `data.url` 指向的地址；链接元素的 `href` 是绑定的真实地址，不再原样显示 `{{ url }}`。
- [B2] 页面用 `v-text` 以纯文本显示 `summary`（“共 3 个集合”）；`rawHtml` 经 `v-html` 渲染后页面出现加粗的“已保存”。
- [B3] 状态行用三目表达式显示：初始 `loading` 为 `false` 时显示“已完成”，点击“切换 loading”后显示“加载中…”，再点恢复为“已完成”。

- [C1] 只在 `src/App.vue` 的 TODO 位置修改模板：链接改用 `v-bind`（不得在属性里写 `{{ }}`），`rawHtml` 用 `v-html` 渲染，状态行用三目表达式；保留已有 `data` 字段与值，不改 `src/main.js`、`index.html`，不引入额外依赖。

## 理解题

- [U1] 为什么不能把 `url` 直接写在 `href="{{ url }}"` 里，而要改用 `v-bind`？
  - 关键点：HTML 属性中的 `{{ }}` 不会被 Vue 2 当作插值编译（不是合法绑定）；浏览器会把 `{{ url }}` 当作字面量 URL；属性绑定必须使用 `v-bind:href` 或 `:href` 才是表达式。
- [U2] `v-text` 和 `v-html` 在渲染 `summary` 与 `rawHtml` 时有什么区别？为什么用户输入不能直接用 `v-html`？
  - 关键点：`v-text` 写入文本内容、不解析其中的标签；`v-html` 把字符串解析成真实 HTML 节点（`<strong>` 变成加粗）；对用户输入使用 `v-html` 会有 XSS 注入风险，只应渲染可信或已净化的内容。

## 不检查

- 页面布局、配色、字体、按钮样式或额外装饰。
- 本练习没有要求的组件拆分、路由、额外指令或 XSS 净化库。
