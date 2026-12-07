# 阶段 2 · 任务状态与解构

这一阶段只处理“数据是什么、怎么改”。派生状态在阶段 3，不放在这里。

## 文件

- `src/stages/02-state/useTasks.js`：任务数组、筛选条件、关键词和增删改方法。
- `src/shared/data/seed.js`：首次进入时的种子任务。

## 重点

- 外层用 `reactive` 组织一组状态。
- 返回前用 `toRefs` 拆成可解构的 ref。
- 直接解构 `reactive` 会丢掉响应性，所以这里不在模板里直接解构原对象。

## 任务

1. 在 `useTasks.js` 里找出 `reactive` 整体和 `toRefs` 解构。
2. 解释为什么不能把 `state.tasks` 直接解构成普通变量。
3. 给表单增加一个 `editingId` 字段，用 `ref` 实现编辑状态。
4. 刷新页面，确认任务变化仍然保存在 `localStorage`。

## 完成标志

新增、完成、删除任务后，任务数组立即变化；刷新后数据还在。

## 对应知识点

`ref`、`reactive`、`ref` 与 `reactive` 的对比、`toRefs`。
