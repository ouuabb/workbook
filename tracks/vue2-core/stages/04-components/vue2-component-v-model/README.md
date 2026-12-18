# VUE2-4.6 组件上的 v-model

对应线上知识卡：[VUE2-4.6 组件上的 v-model](https://cordis.234.wiki/cards/2aeab453-c4b9-4b5c-b9c0-975895ae3ac4)

## 目标

理解组件上的 `v-model` 默认等价于 `:value` 加 `@input`，并在子组件中实现 value prop 到 input 事件的闭环。

## 运行

在仓库根目录执行：

```bash
npm install --prefix tracks/vue2-core
npm run ex -- vue2-core vue2-component-v-model
```

只想换端口时加 `--port 5174`。首次运行前先安装一次依赖。

## 任务

1. 在 `MyInput.vue` 中补全 `onInput`，把输入值通过 `$emit('input', ...)` 交给父组件。
2. 运行后输入内容，确认父组件的 `name` 与右侧镜像文字同步变化。
3. 给子组件增加 `model: { prop: 'value', event: 'input' }` 的说明注释，想一想如果换成自定义 prop 名称，父组件为什么仍能写 v-model。
4. 点击“重置”按钮，确认输入框内容回到初始值。

## 自检

- 只写 `<MyInput v-model="name" />` 就能让父子值同步。
- 子组件没有声明 `model` 时 v-model 仍按 value/input 工作。
- 输入时父组件的 `name` 和镜像文字实时一致。

## 理解题

做完后在 [理解题.md](理解题.md) 中用文字回答下面的问题；验收时会检查你的回答。

## 你可以先看

- `src/App.vue`
- `src/MyInput.vue`
