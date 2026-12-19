# VUE2-4.1 props 是什么与单向数据流

对应线上知识卡：[VUE2-4.1 props 是什么与单向数据流](https://cordis.234.wiki/cards/ef128e31-868f-4476-85d0-dac8f34e23c8)

## 目标

用一个父组件和子组件的列表，理解 props 只负责把数据从父流向子，子组件想修改数据时应通过事件通知父组件。

## 运行

在仓库根目录执行：

```bash
npm install --prefix tracks/vue2-core
npm run ex -- vue2-core vue2-props-one-way-flow
```

只想换端口时加 `--port 5174`。首次运行前先安装一次依赖。

## 任务

1. 在 `ChildPanel.vue` 中为每一行补一个“删除”按钮，点击时调用 `handleRemove(item)`。
2. 在 `handleRemove` 里实现 `this.$emit('remove', item.id)`，不要修改 `items`。
3. 运行页面并删除两项，观察父组件的 `removed` 记录与列表是否同步更新。
4. 把父组件的 `parentTitle` 改成任意文字，确认子组件标题实时跟随。

## 自检

- 删除后父组件列表减少，`removed` 中出现被删文字。
- 子组件代码里没有对 `items` 或 `title` 的赋值。
- 在浏览器控制台没有看到“Avoid mutating a prop directly”警告。

## 理解题

做完后在 [理解题.md](理解题.md) 中用文字回答下面的问题；验收时会检查你的回答。

## 你可以先看

- `src/App.vue`
- `src/ChildPanel.vue`
