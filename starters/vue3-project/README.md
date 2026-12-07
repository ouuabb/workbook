# Vue 3 学习工作台

这是一个可以直接运行的 Vue 3 综合练习项目。目标不是做一个作品集，而是把 18 个核心知识点放进同一个页面，让你在真实交互里反复使用。

## 先运行

```bash
tar -xzf vue3-project-starter.tgz
cd vue3-project
npm install
npm run dev
```

打开终端提示的地址。默认端口是 `5175`。

项目不需要 Router、Pinia 或后端。它们各自有独立练习路径。

## 怎么练

不要一口气把代码看完。建议按下面顺序做：

1. 先运行原项目，确认页面能用。
2. 每进入一个阶段，先把对应文件合上。
3. 按任务描述自己写一遍，再对照源码。
4. 页面行为对不上时，先看控制台，再回到对应文章查概念。
5. 每个阶段结束后，勾掉 `README` 末尾的验收项。

这个项目是“参考实现 + 改造任务”，不是填空。代码已经跑通，练习的是理解后重新组织。

## 数据流

```text
useTasks
  ├─ 任务数据与筛选
  ├─ computed 派生列表和统计
  └─ watch 写入 localStorage

StudyBoard
  ├─ TaskComposer ── emit('create') ──> StudyBoard
  ├─ TaskCard ───── emit('toggle'/'remove') ──> StudyBoard
  ├─ Panel ──────── 默认/具名/作用域插槽
  └─ ToastStack <── mitt 事件 ── useToast

App
  └─ provideTheme ──> ThemeToggle / 后代组件
```

## 阶段 1：应用外壳

涉及：`setup`、`<script setup>`、`provide/inject`。

文件：

- `src/App.vue`
- `src/components/LegacyStatus.vue`
- `src/composables/useTheme.js`
- `src/components/ThemeToggle.vue`

观察：

- `App.vue` 用 `<script setup>`，顶层变量直接进入模板。
- `LegacyStatus.vue` 保留 Options API 的 `setup()`，展示它和 `<script setup>` 可以并存。
- `provideTheme` 在祖先组件提供主题，`ThemeToggle` 用 `inject` 消费。

练习：

1. 把 `LegacyStatus` 改成 `<script setup>`，保留相同显示。
2. 把主题初始值改成读取 `localStorage`。
3. 给主题增加第三档「跟随系统」。

验收：

- 切换主题时，页面颜色变化，刷新后仍能记住。
- 能说清 `provide` 和 `inject` 的方向。

## 阶段 2：任务状态

涉及：`ref`、`reactive`、`ref` 与 `reactive` 的差异、`toRefs`。

文件：

- `src/composables/useTasks.js`
- `src/data/seed.js`

观察：

- `state` 用 `reactive`，把任务、筛选、关键词放在一起。
- `toRefs(state)` 解构出 `tasks`、`filter`、`keyword`，避免直接解构 reactive 丢响应。
- `TaskComposer` 里的表单字段用 `ref`。

练习：

1. 新增一个 `editingId` 字段，用 `ref` 和 `reactive` 各实现一次，比较模板中的写法。
2. 不改 `useTasks` 的返回值，把 `keyword` 改成 `reactive` 对象里的字段。
3. 说明为什么不能直接 `const { tasks } = state`。

验收：

- 新增任务后页面立即更新。
- 刷新后任务仍在。
- 能解释 `ref` 包装对象后为什么要 `.value`。

## 阶段 3：派生状态与副作用

涉及：`computed`、`watch`、`watchEffect`。

文件：

- `src/composables/useTasks.js`
- `src/components/StudyBoard.vue`
- `src/components/TaskCard.vue`

观察：

- `visibleTasks` 和 `stats` 都是 `computed`，没有手动维护。
- `watch(tasks, ..., { deep: true })` 负责持久化。
- `watchEffect` 读取 `stats.percent`，自动同步页面标题。

练习：

1. 增加「只看高优先级」筛选。
2. 把关键词搜索改成 250ms 防抖。
3. 给 `watchEffect` 增加一个副作用：把完成率写入 `sessionStorage`。
4. 让完成率低于 30% 时，在页面标题前加 `[加把劲]`。

验收：

- 修改任务后，统计、标题、本地存储同步变化。
- 能从代码指出 `watch` 和 `watchEffect` 的依赖来源。

## 阶段 4：生命周期

涉及：`onMounted`、`onUnmounted`、生命周期中的清理。

文件：

- `src/composables/useClock.js`
- `src/components/ClockBadge.vue`
- `src/components/ToastStack.vue`

观察：

- `useClock` 在挂载时启动定时器，卸载时清理。
- `ToastStack` 在挂载时订阅 mitt，卸载时解绑并清掉定时器。

练习：

1. 把 `useClock` 改成只有页面可见时才计时。
2. 在 `StudyBoard` 挂载时打印一条日志，卸载时再打印一条。
3. 故意删掉 `clearInterval`，观察内存与行为变化，再恢复。

验收：

- 控制台没有重复定时器。
- 组件卸载后不再更新旧状态。

## 阶段 5：DOM 与组件实例

涉及：模板 ref、`defineExpose`、`$refs`。

文件：

- `src/components/StudyBoard.vue`
- `src/components/TaskComposer.vue`

观察：

- `searchInput` 是 DOM 模板 ref，点击「聚焦搜索」后调用 `focus()`。
- `composer` 是组件模板 ref，父组件可以调用 `reset()`。
- `TaskComposer` 用 `defineExpose` 暴露 `reset`。
- 「打印 $refs」按钮演示模板中的 `$refs` 对象。

练习：

1. 给 `TaskComposer` 增加 `focusTitle()`，父组件通过 ref 调用它。
2. 在 `onMounted` 后聚焦一次搜索框。
3. 说明为什么在 setup 顶层立即读 `searchInput.value` 拿不到 DOM。

验收：

- 搜索框能被按钮聚焦。
- 父组件能通过 ref 清空子组件表单。
- 控制台能打印 `$refs`。

## 阶段 6：组件契约

涉及：`defineProps`、`defineEmits`、单向数据流。

文件：

- `src/components/TaskCard.vue`
- `src/components/TaskComposer.vue`
- `src/components/StatCard.vue`
- `src/components/StudyBoard.vue`

观察：

- `TaskCard` 接收 `task`，不修改它，只 emit `toggle` 和 `remove`。
- `TaskComposer` 不直接改任务数组，只 emit `create`。
- `StatCard` 用 props 接收标题和值。

练习：

1. 给 `TaskCard` 增加 `@edit` 事件，并在父组件里实现编辑。
2. 把 `TaskComposer` 的 `create` 事件改成 TypeScript 风格的 `defineEmits` 类型（可选）。
3. 给 `StatCard` 增加一个 `loading` 状态，加载时显示占位。

验收：

- 子组件没有直接改父级任务数组。
- 父组件能收到事件并更新数据。
- 能指出 `emit` 的每个参数来自哪里。

## 阶段 7：复用与插槽

涉及：自定义 hooks、默认插槽、具名插槽、作用域插槽。

文件：

- `src/composables/useTasks.js`
- `src/composables/useClock.js`
- `src/composables/useToast.js`
- `src/components/Panel.vue`
- `src/components/StudyBoard.vue`

观察：

- `useTasks`、`useClock`、`useToast` 都是组合式函数，返回组件需要的东西。
- `Panel` 提供 `header`、默认、`footer` 三个插槽。
- 默认插槽通过 `:count` 把数量回传给父组件，父组件用 `#default="{ count }"` 接收。

练习：

1. 把 `Panel` 改成一个可折叠面板，`open` 用 `v-model` 控制。
2. 增加 `actions` 具名插槽。
3. 给任务列表加一个作用域插槽，把 `task` 传给父级自定义渲染。

验收：

- 页面至少使用三种插槽。
- 能说清「父组件提供结构、子组件提供数据」的方向。

## 阶段 8：跨组件通信

涉及：mitt、`v-model`、`$attrs`、`$parent`、`$refs`、provide/inject。

文件：

- `src/utils/emitter.js`
- `src/composables/useToast.js`
- `src/components/ToastStack.vue`
- `src/components/BaseInput.vue`
- `src/components/TaskComposer.vue`
- `src/composables/useTheme.js`

观察：

- `useToast` emit 一个 `toast` 事件，`ToastStack` 用 mitt 订阅。
- `BaseInput` 用 `modelValue + update:modelValue` 实现 `v-model`。
- `BaseInput` 把 `$attrs` 绑到内部 `input`，所以 `placeholder` 和 `aria-label` 能透传。
- `TaskComposer` 的按钮演示 `$parent` 调用父组件方法。
- 主题通过 `provide/inject` 跨层传递，不经过中间 props。

练习：

1. 给 `BaseInput` 增加 `type`、`maxlength` 透传测试。
2. 用 mitt 增加第二类通知，例如 `task-removed`，并让统计卡闪一下。
3. 把 `$parent` 调用改成 emit，再说明为什么更推荐。
4. 把主题从 provide/inject 改成 props 逐层传递，比较改动量。

验收：

- `v-model` 能双向同步。
- `$attrs` 能透传未声明属性。
- toast 能出现并自动消失。
- 能说清五种通信方式各自适合什么场景。

## 最终验收

- [ ] 能新增、完成、删除任务，刷新后仍存在。
- [ ] 能按全部、未完成、已完成筛选，并同步搜索。
- [ ] 完成率和页面标题自动更新。
- [ ] 主题切换可用，刷新后保留。
- [ ] 搜索框、表单、子组件 ref 都能被调用。
- [ ] 至少三种插槽都在页面中生效。
- [ ] toast 在组件卸载后不再报错。
- [ ] 能不看笔记讲清 18 个知识点分别在哪个文件、解决什么问题。

## 目录

```text
src/
  App.vue
  main.js
  styles.css
  components/
    BaseInput.vue
    ClockBadge.vue
    LegacyStatus.vue
    Panel.vue
    StatCard.vue
    StudyBoard.vue
    TaskCard.vue
    TaskComposer.vue
    ThemeToggle.vue
    ToastStack.vue
  composables/
    useClock.js
    useTasks.js
    useTheme.js
    useToast.js
  data/
    seed.js
  utils/
    emitter.js
```

## 说明

- 第 12 节 TypeScript 按之前的要求没有作为本项目主线；需要时可以把 `Task` 和 props 改成接口。
- 项目只练 Vue 3 核心。Vue Router 和 Pinia 的练习在独立课程中。
- 代码全部带中文注释，可以直接改，不需要先搭环境。
