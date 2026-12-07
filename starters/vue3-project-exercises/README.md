# Vue 3 学习工作台 · 练习版

这是综合练习项目的**练习版**，不是参考实现。

参考版在仓库的 `starters/vue3-project/`，也可以在练习页点「下载参考版」单独下载。练习版压缩包里不包含参考版；卡住 20 分钟再看，不要一开始就对照着抄。

## 先跑起来

```bash
npm install
npm run dev
```

打开终端提示的地址。

练习版**一开始就能启动，但很多行为不会工作**。这是故意的：所有主要流程都留了 `TODO`，你按阶段实现，页面才会逐步完整。

## 这个包的边界

已经给你：

- 目录结构、文件拆分和导入关系。
- 页面模板、CSS、种子数据和事件总线实例。
- 组件接口的大致形状，比如 `TaskCard` 的 `task` prop、`TaskComposer` 的字段。
- 每个文件顶部的工作流说明、步骤和验收标准。
- 参考版源码，用于卡住时对照。

需要你写：

- 状态、派生状态、生命周期和清理。
- 表单绑定、事件、组件通信和跨层通信。
- 模板 ref、`defineExpose`、插槽的扩展。
- `StudyBoard` 里的整合逻辑。

不是让你从空白搭架子，也不是只填一两个关键字。每个 `TODO` 都对应一条跨文件的流程。

## 怎么用

1. 从阶段 1 开始，只打开当前阶段的文件。
2. 读文件顶部的注释：目标 → 步骤 → 验收。
3. 实现后运行 `npm run dev`，按验收标准手动检查。
4. 通过后再进入下一阶段；不要一次把所有 TODO 填完。
5. 卡住 20 分钟，再打开参考版对应文件。看完关掉，不要复制整段。

查看所有 TODO：

```bash
grep -R "TODO" src
```

## 八个阶段

| 阶段 | 目录 | 你要完成的工作流 | 主要文件 |
| --- | --- | --- | --- |
| 1 | `src/stages/01-shell` | 根组件提供主题，后代读取并切换 | `useTheme.js` |
| 2 | `src/stages/02-state` | 任务状态、恢复、增删改 | `useTasks.js` |
| 3 | `src/stages/03-derived` | 筛选/搜索/统计、持久化、标题副作用 | `useTaskView.js` |
| 4 | `src/stages/04-lifecycle` | 时钟挂载与卸载清理、通知计时器 | `useClock.js`、`ToastStack.vue` |
| 5 | `src/stages/05-refs` | 输入框 v-model、模板 ref、组件 ref | `SearchBar.vue`、`StudyBoard.vue` |
| 6 | `src/stages/06-components` | 任务卡片的 props、事件、父组件更新 | `TaskCard.vue`、`StudyBoard.vue` |
| 7 | `src/stages/07-reuse` | 扩展 Panel 的 `actions` 具名插槽 | `Panel.vue`、`StudyBoard.vue` |
| 8 | `src/stages/08-communication` | mitt 通知、v-model/$attrs、表单事件、$parent | `useToast.js`、`BaseInput.vue`、`TaskComposer.vue`、`StudyBoard.vue` |

每个阶段目录还有一份 `README.md`，里面是该阶段的知识点和验收标准。

## 学习顺序

1. 先让主题和时钟正常。
2. 再让任务增删改正常。
3. 再做筛选、搜索、统计和刷新保留。
4. 最后补表单、通知、模板 ref 和插槽。

不要先改 `StudyBoard.vue` 的所有 TODO。先完成它依赖的阶段，再回来接线。

## 数据流

```text
useTasks（阶段 2）
   │ tasks / filter / keyword
   ▼
useTaskView（阶段 3）
   │ visibleTasks / stats
   ▼
StudyBoard（app/）
   ├─ SearchBar（阶段 5）── v-model / 模板 ref
   ├─ TaskCard / StatCard（阶段 6）── props / emit
   ├─ Panel（阶段 7）── 插槽
   └─ TaskComposer / BaseInput（阶段 8）── v-model / $attrs / $parent
```

主题：`App.vue` → `provideTheme` → `ThemeToggle`。
通知：`useToast` → mitt → `ToastStack`。

## 完成标准

- 新增、切换、删除、清理已完成任务都能工作。
- 筛选、搜索、统计和页面标题同步变化。
- 刷新后任务还在。
- 主题能切换，通知能出现并自动消失。
- 搜索框能被按钮聚焦，表单能被父组件清空。
- 能解释数据为什么这样流动，而不是只让页面“看起来能用”。

## 对应知识点

setup、script setup、ref、reactive、ref/reactive 对比、toRefs、computed、watch、watchEffect、生命周期、模板 ref、props、hooks、自定义事件、mitt、v-model/$attrs、$refs/$parent/provide/inject、slots。

不包含 TypeScript。
