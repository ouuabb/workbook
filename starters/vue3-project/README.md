# Vue 3 学习工作台

一个覆盖 Vue 3 核心知识点的综合练习项目。项目已经能运行，你的任务是按 `src/stages/` 的阶段目录逐段改造，而不是从空白开始写。

- 在线说明：<https://ouuabb.github.io/workbook/vue3/practice.html>
- 课程主页：<https://ouuabb.github.io/workbook/vue3/index.html>
- 当前覆盖 18 个核心点，不包含 TypeScript。

## 先跑起来

```bash
npm install
npm run dev
```

打开终端提示的地址。初始化时任务数据来自 `src/shared/data/seed.js`，之后的修改会写入 `localStorage`。

## 目录就是练习路线

```text
src/
├─ App.vue                      # 根组件：外壳、主题、时钟、通知
├─ app/
│  └─ StudyBoard.vue            # 最终整合：把 8 个阶段连起来
├─ shared/
│  ├─ data/seed.js              # 种子任务
│  └─ utils/emitter.js          # mitt 实例
└─ stages/
   ├─ 01-shell/                 # setup、script setup、provide/inject
   ├─ 02-state/                 # ref、reactive、toRefs
   ├─ 03-derived/               # computed、watch、watchEffect
   ├─ 04-lifecycle/             # 生命周期、定时器清理
   ├─ 05-refs/                  # 模板 ref、组件 ref、defineExpose
   ├─ 06-components/            # props、自定义事件、单向数据流
   ├─ 07-reuse/                 # hooks、默认/具名/作用域插槽
   └─ 08-communication/         # mitt、v-model、$attrs、$parent
```

每个阶段目录都有自己的 `README.md`，先读它，再改同一目录里的文件。`src/app/StudyBoard.vue` 是最终拼装区，不属于某一个知识点；它把各阶段的导出组合起来。

## 阶段与知识点

| 阶段 | 目录 | 知识点 |
| --- | --- | --- |
| 1 | [`01-shell`](src/stages/01-shell/README.md) | setup、script setup、provide/inject |
| 2 | [`02-state`](src/stages/02-state/README.md) | ref、reactive、ref/reactive 对比、toRefs |
| 3 | [`03-derived`](src/stages/03-derived/README.md) | computed、watch、watchEffect |
| 4 | [`04-lifecycle`](src/stages/04-lifecycle/README.md) | onMounted、onUnmounted、清理 |
| 5 | [`05-refs`](src/stages/05-refs/README.md) | 模板 ref、defineExpose、$refs |
| 6 | [`06-components`](src/stages/06-components/README.md) | props、emit、单向数据流 |
| 7 | [`07-reuse`](src/stages/07-reuse/README.md) | hooks、三类插槽 |
| 8 | [`08-communication`](src/stages/08-communication/README.md) | mitt、v-model、$attrs、$parent |

## 怎么练

1. 先运行完整项目，点一遍新增、完成、删除、筛选、搜索、主题和通知。
2. 打开当前阶段的 `README.md`，只看该目录和它列出的文件。
3. 第一遍照着参考代码抄并跑通；第二遍再合上参考代码，按任务清单改，改完刷新页面验收。
4. 一个阶段通过后再进入下一个阶段，不要同时改多个阶段。
5. 卡住时再打开该目录的源码对照，不直接复制整段。

## 数据流

```text
useTasks（阶段 2）
   │ tasks / filter / keyword
   ▼
useTaskView（阶段 3）
   │ visibleTasks / stats
   ▼
StudyBoard（app/）
   ├─ SearchBar（阶段 5）── 模板 ref
   ├─ TaskCard / StatCard（阶段 6）── props / emit
   ├─ Panel（阶段 7）── 插槽
   └─ TaskComposer / BaseInput（阶段 8）── v-model / $attrs / $parent
```

主题在 `App.vue` 里 provide，由 `ThemeToggle` 和页面样式 inject 使用；通知由 `useToast` 通过 mitt 发出，`ToastStack` 订阅并渲染。

## 完成标准

- 18 个知识点都能在目录里找到对应文件。
- 每个阶段目录的 README 任务至少完成一遍。
- 刷新后任务还在；卸载后没有残留定时器或 mitt 监听。
- 能说清楚每个通信方式为什么这样选。
