# v-model 与表单控件

对应线上知识卡：[VUE2-1.5 v-model 与表单控件](https://cordis.234.wiki/cards/9f80e3aa-00df-4e77-9881-7c32d2ebf7d5)

## 目标

用 `v-model` 绑定文本、数字、下拉与复选框，并亲手体会 `.trim`、`.number` 修饰符。

## 涉及文件

- `src/App.vue`
- `src/main.js`
- `index.html`

## 运行

在仓库根目录执行：

```bash
npm install --prefix tracks/vue2-core
npm run ex -- vue2-core vue2-v-model-form
```

只想换端口时加 `--port 5174`。

## 任务

1. 名称输入框已绑定 `v-model="form.name"`；加上 `.trim` 修饰符。
2. 超时输入框已绑定 `v-model="form.timeout"`（文本输入控件，可直接输入字母）；加上 `.number` 修饰符，再试在框里输入字母观察结果。
3. 给“跟随重定向”复选框绑定 `v-model="form.followRedirect"`。
4. 给“启用 A / 启用 B”两个复选框绑定同一个数组 `v-model="tags"`，并在 `data` 里声明 `tags: []`。

## 自检

- 在名称框里输入前后带空格的内容，输入后（或失焦后）`form.name` 不含首尾空格。
- 超时框里输入数字时，下方预览中 `timeout` 的类型是 `number`；输入字母时类型变为 `string`，值保留原字符串而不会变成 `NaN`。
- 勾选/取消“跟随重定向”时 `form.followRedirect` 在 `true` / `false` 之间切换。
- 同时勾选“启用 A”“启用 B”时 `tags` 包含 `"a"`、`"b"`；全部取消后是空数组。

## 理解题

做完后用文字回答下面的问题，不需要写进代码；验收时会检查你的回答。

- [U1] `v-model` 在文本输入框、复选框和下拉框上分别做了哪些绑定？
- [U2] `.trim` 与 `.number` 修饰符分别对写入的数据做了什么？`.number` 遇到无法转换的输入会怎样？
- [U3] 两个复选框为什么要绑定同一个数组 `tags`，以及为什么必须在 `data` 里先声明它？

## 你可以先看

- `src/App.vue` 中的 `TODO` 注释。
- 对应知识卡的“最小示例”和“边界与常见错误”部分。
