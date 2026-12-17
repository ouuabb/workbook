# VUE2-4.3 props 的默认值与必填

对应线上知识卡：[VUE2-4.3 props 的默认值与必填](https://cordis.234.wiki/cards/f9adf0c7-7752-4ea3-804f-29e613169ed2)

## 目标

练习 props 的 required、default 与 validator，理解必填项缺失时的警告，以及对象/数组默认值为什么要用工厂函数。

## 运行

在仓库根目录执行：

```bash
npm install --prefix tracks/vue2-core
npm run ex -- vue2-core vue2-props-required-default
```

只想换端口时加 `--port 5174`。首次运行前先安装一次依赖。

## 任务

1. 在 `ChildPanel.vue` 中声明 props：`title`（String，required）、`subtitle`（String，默认“暂无副标题”）、`tone`（String，默认“info”，validator 只允许 `info` / `warn`）、`actions`（Array，默认用工厂函数返回空数组）。
2. 在模板中渲染 `subtitle`，并用 `v-for` 渲染 `actions` 里的按钮文字。
3. 取消“传入 title”复选框，观察必填 prop 缺失时子组件的占位文字和控制台警告。
4. 把 `tone` 在 info / warn / danger 间切换，确认 validator 只在合法值时通过。

## 自检

- tone 不在 info、warn 中时开发环境出现 validator 警告。
- 没有传入 title 时页面仍能渲染，同时控制台出现 missing required prop 警告。
- actions 的默认值写成 `() => []`，不是共享的 `[]`。

## 理解题

做完后用文字回答下面的问题，不需要写进代码；验收时会检查你的回答。

- [U1] 为什么数组/对象 prop 的 `default` 要写成工厂函数 `() => []`，而不能直接写 `[]`？
- [U2] 设置 `required: true` 的 prop 没有传入时，Vue 会怎样？页面还能渲染吗？
- [U3] `validator` 返回 `false` 时会发生什么？它应该写成什么样的判断？

## 你可以先看

- `src/App.vue`
- `src/ChildPanel.vue`
