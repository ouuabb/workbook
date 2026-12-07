# 阶段 6 · 组件契约：props 与事件

这一阶段把“展示”和“修改”分开：任务卡只展示，表单只收集，数据修改回到父组件。

## 文件

- `src/stages/06-components/StatCard.vue`：用 props 接收标题、数值和提示。
- `src/stages/06-components/TaskCard.vue`：接收 `task`，通过 `emit` 发出 `toggle` / `remove`。
- `src/app/StudyBoard.vue`：监听事件并修改任务数组。

## 重点

- 子组件不直接改父组件的数据，单向数据流更可预测。
- props 只读；需要修改时发事件，让父组件决定。
- 事件名和 payload 就是组件的公开契约。

## 任务

1. 给 `TaskCard` 增加 `edit` 事件，并在父组件里实现编辑。
2. 搜索 `TaskCard.vue`，确认它没有直接修改 `task.done`。
3. 给 `StatCard` 增加 `loading` 状态和占位显示。
4. 用 Vue Devtools 观察一次 `toggle` 事件的 payload。

## 完成标志

任务卡不持有修改逻辑；父组件能收到并处理所有事件。

## 对应知识点

props、自定义事件、单向数据流。
