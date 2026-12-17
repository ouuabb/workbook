# props 的默认值与必填

对应线上知识卡：[VUE3-7.1.5 props 的默认值与必填](https://cordis.234.wiki/cards/25009db5-56fc-41cc-a1cc-8c6016a76dec)

## 目标

区分必填 props 与带默认值的可选 props，理解对象/数组默认值必须用工厂函数，并观察缺失必填项的警告。

## 运行

在仓库根目录执行：

```bash
npm install --prefix tracks/vue3-core
npm run ex -- vue3-core v3-props-default-required
```

只想换端口时加 `--port 5174`。

## 任务

1. 在 `InfoPanel.vue` 中声明：`title` 必填 String；`tone` 默认 `'default'`；`rows` 默认 `() => []`；`dense` 为 Boolean 默认 false。
2. 父组件已经渲染了“完整传参”“漏传 title”“不传 tone/rows”三个实例。
3. 观察页面显示，并打开控制台查看漏传 title 的警告。

## 自检

- 完整传参实例正常显示 title、tone、rows，并应用 dense 样式。
- 漏传 title 的实例在控制台出现 required 警告。
- 不传 tone/rows 的实例显示 default 和空列表。

## 理解题

做完后用文字回答下面的问题，不需要写进代码；验收时会检查你的回答。

- [U1] 为什么漏传必填的 `title` 时页面仍能渲染，但控制台出现警告？
- [U2] 为什么 `rows` 的默认值要用工厂函数，而 `dense` 可以直接默认 `false`？

## 你可以先看

- `src/components/InfoPanel.vue` 的 `TODO`。
- `src/App.vue` 中三个实例分别传了哪些属性。
