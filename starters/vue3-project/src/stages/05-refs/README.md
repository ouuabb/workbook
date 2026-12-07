# 阶段 5 · 模板引用与组件实例

这一阶段让父组件直接操作搜索框和任务表单，理解模板 ref、`defineExpose` 和 `$refs`。

## 文件

- `src/stages/05-refs/SearchBar.vue`：内部 input 的模板 ref + `defineExpose({ focus })`。
- `src/app/StudyBoard.vue`：通过 `searchBar` 组件 ref 调用 `focus()`。
- `src/stages/08-communication/TaskComposer.vue`：通过 `defineExpose` 暴露 `reset()`。

## 重点

- 模板 ref 在挂载后才有值，访问时用 `?.` 防止空值。
- 子组件默认是封闭的，只有 `defineExpose` 暴露的方法才能被父组件调用。
- `$refs` 是父组件访问子组件的旧式入口，适合演示，不建议滥用。

## 任务

1. 点击“聚焦搜索”，让搜索框获得焦点。
2. 通过 `composer` 模板 ref 清空 `TaskComposer` 的表单。
3. 给 `TaskComposer` 增加 `focusTitle()`，让父组件也能聚焦标题。
4. 点击“打印 $refs”，在控制台比较两个组件实例。

## 完成标志

两个按钮都能通过父组件调用子组件方法，没有空引用报错。

## 对应知识点

模板 ref、组件 ref、`defineExpose`、`$refs`。
