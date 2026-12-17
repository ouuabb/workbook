# VUE2-4.2 props 的声明、类型与校验

对应线上知识卡：[VUE2-4.2 props 的声明、类型与校验](https://cordis.234.wiki/cards/587f2604-9ba0-40c8-bd30-3f0cba0bda30)

## 目标

给子组件的 props 写清类型、默认值和 validator 校验，观察传入错误类型或不符合校验规则的值时会发生什么。

## 运行

在仓库根目录执行：

```bash
npm install --prefix tracks/vue2-core
npm run ex -- vue2-core vue2-props-type-validation
```

只想换端口时加 `--port 5174`。首次运行前先安装一次依赖。

## 任务

1. 在 `MyInput.vue` 中用对象形式声明 `label`（String，默认“用户名”）、`value`（String，默认空串）、`count`（Number，默认 0，validator 要求是偶数）。
2. 在 `input` 上监听 `input` 事件，通过 `this.$emit('input', event.target.value)` 把输入值交回父组件。
3. 运行后切换“传入非法 count”复选框，观察开发环境控制台里 Vue 给出的类型/校验警告。
4. 把父组件中的 `count` 改成奇数，确认 validator 警告出现但页面仍然渲染。

## 自检

- props 以对象形式声明，包含 type、default 或 validator。
- 输入框内容变化时，父组件上的 `name` 同步变化。
- 切换非法 count 后控制台出现校验警告，且没有脚本报错。

## 理解题

做完后用文字回答下面的问题，不需要写进代码；验收时会检查你的回答。

- [U1] props 对象声明里的 `type`、`default`、`validator` 分别起什么作用？
- [U2] 子组件输入后父组件的 `name` 为什么能同步更新？
- [U3] 传入非法 `count`（字符串 `two` 或奇数）时为什么页面还能继续渲染？

## 你可以先看

- `src/App.vue`
- `src/MyInput.vue`
