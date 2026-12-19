# 验收单：vue2-v-model-form

- 练习：`vue2-core/stages/01-template/05-vue2-v-model-form`
- 知识卡：VUE2-1.5 v-model 与表单控件
- 验收版本：1

## 必过项

- [B1] 在名称输入框输入前后带空格的内容（如 `  vue  `），输入后或失焦后 `form.name` 不含首尾空格（`form` 预览中显示 `vue`）。
- [B2] 在超时输入框（文本输入控件，允许输入字母）输入数字后，下方预览显示 `timeout` 的类型是 `number`；清空后输入字母（如 `abc`）时类型变为 `string` 且不会变成 `NaN`；切换方法下拉框时 `form.method` 在 `GET` / `POST` 间变化。
- [B3] 勾选或取消“跟随重定向”时 `form.followRedirect` 在 `true` / `false` 间切换（初始为 `true`）；同时勾选“启用 A”“启用 B”时 `tags` 包含 `"a"`、`"b"`，全部取消后 `tags` 为空数组。

- [C1] 在 `src/App.vue` 中给名称框加 `.trim`、给超时框加 `.number`、给“跟随重定向”复选框绑定 `v-model="form.followRedirect"`、给两个复选框都绑定 `v-model="tags"`（`value` 分别为 `a`/`b`），并在 `data` 中声明 `tags: []`；不改 `form` 其他字段与初值，不把超时输入框改回 `type="number"`，不引入额外依赖。

## 理解题

- [U1] `v-model` 在文本输入框、复选框和下拉框上分别做了哪些绑定？
  - 关键点：文本输入框绑定 `value` 并监听 `input` 事件；单个复选框绑定 `checked` 布尔值；多个复选框共用数组时按 `value` 增删元素；下拉框绑定选中项的 `value`；本质是绑定属性加事件监听的语法糖。
- [U2] `.trim` 与 `.number` 修饰符分别对写入的数据做了什么？`.number` 遇到无法转换的输入会怎样？
  - 关键点：`.trim` 去掉输入值的首尾空白；`.number` 尝试用 `parseFloat` 转成数字；转换失败（如输入字母）时保留原字符串而不是变成 `NaN`，所以字段类型不一定是 `number`。
- [U3] 两个复选框为什么要绑定同一个数组 `tags`，以及为什么必须在 `data` 里先声明它？
  - 关键点：数组绑定让每个复选框的 `value` 分别对应数组中的一个元素，勾选加入、取消移除；`tags` 必须在 `data` 中预先声明，Vue 2 才能把它变成响应式属性，否则新增属性不会触发更新。

## 不检查

- 页面布局、配色、字体、按钮样式或额外装饰。
- 本练习没有要求的其他表单修饰符（如 `.lazy`）、表单校验库或额外依赖。
