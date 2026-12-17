# 多个 v-model 与自定义 v-model 名

对应线上知识卡：[VUE3-7.3.2 多个 v-model 与自定义 v-model 名](https://cordis.234.wiki/cards/1496634e-90c4-4ad8-ae5a-788da3cda4ae)

## 目标

在一个组件上使用多个 v-model，并通过自定义名字的 prop 与 update:xxx 事件完成双向绑定。

## 运行

在仓库根目录执行：

```bash
npm install --prefix tracks/vue3-core
npm run ex -- vue3-core v3-multiple-v-model
```

只想换端口时加 `--port 5174`。

## 任务

1. 在 `NameFields.vue` 中声明 `first`、`last` 两个 String prop。
2. 声明 `update:first` 与 `update:last` 两个事件。
3. 两个输入框分别绑定对应的 prop，输入时 emit 对应的 `update:first` / `update:last`。
4. 父组件用 `v-model:first="firstName" v-model:last="lastName"` 绑定，检查两个回显是否同步。

## 自检

- 在“名”输入框输入时，父组件的 firstName 回显同步更新。
- 在“姓”输入框输入时，父组件的 lastName 回显同步更新。
- 两个输入框不会互相覆盖。

## 理解题

做完后用文字回答下面的问题，不需要写进代码；验收时会检查你的回答。

- [U1] `v-model:first="firstName"` 在子组件上对应哪个 prop 和哪个事件？
- [U2] 为什么两个输入框要各自 emit 不同事件，而不能共用一个 `update:modelValue`？

## 你可以先看

- `src/components/NameFields.vue` 的 `TODO`。
- `src/App.vue` 中的两个 `v-model:xxx` 用法。
