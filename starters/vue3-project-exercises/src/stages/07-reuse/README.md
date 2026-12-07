# 阶段 7 · 复用与插槽

这一阶段把重复的卡片外壳抽成 `Panel`，并用插槽让不同页面复用同一层视觉。

## 文件

- `src/stages/07-reuse/Panel.vue`：默认插槽、具名插槽、作用域插槽。
- `src/app/StudyBoard.vue`：使用 `#header`、`#default="{ count }"`、`#footer`。
- `src/stages/02-state/useTasks.js`、`src/stages/04-lifecycle/useClock.js`、`src/stages/08-communication/useToast.js`：三个组合式函数。

## 重点

- 组合式函数复用“逻辑”，插槽复用“结构”。
- 默认插槽放主体；具名插槽放头部/底部；作用域插槽把子组件数据交回父组件。
- `Panel` 不需要知道任务是什么，只负责布局。

## 任务

1. 把 `Panel` 改成可折叠面板，用 `v-model` 控制展开。
2. 增加 `actions` 具名插槽，把操作按钮交给父组件。
3. 给任务列表增加作用域插槽，让父组件决定每一行怎么渲染。
4. 找出三个组合式函数的共同点：都返回组件需要的状态/方法。

## 完成标志

`Panel` 不引用任务业务；同一个外壳能同时用于任务、统计和提示。

## 对应知识点

自定义 hooks、默认插槽、具名插槽、作用域插槽。
