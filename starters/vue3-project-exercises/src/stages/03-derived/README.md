# 阶段 3 · 统计、筛选与副作用

这一阶段从任务状态派生列表、完成率和页面标题。不要在这里直接改任务数组。

## 文件

- `src/stages/03-derived/useTaskView.js`：`visibleTasks`、`stats`、持久化 `watch`、标题 `watchEffect`。
- `src/app/StudyBoard.vue`：消费这些派生值。

## 重点

- `computed` 的返回值是只读 ref，缓存依赖不变的结果。
- `watch` 适合明确知道“监听谁、变化后做什么”。
- `watchEffect` 自动收集依赖，适合同步一个副作用。

## 任务

1. 给任务增加“只看高优先级”筛选，并放进 `visibleTasks` 的 computed。
2. 把关键词搜索改成 250ms 防抖。
3. 让页面标题在完成率低于 30% 时带一个提示前缀。
4. 刷新页面，确认持久化和标题都没有重复注册。

## 完成标志

完成任务时，列表、完成率和页面标题同时更新，控制台没有重复副作用。

## 对应知识点

`computed`、`watch`、`watchEffect`。
