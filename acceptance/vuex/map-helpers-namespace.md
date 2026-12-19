# 验收单：map-helpers-namespace

- 练习：`vuex/stages/02-state/04-map-helpers-namespace`
- 知识卡：VUEX-2.2 mapState/mapGetters/mapMutations/mapActions 与命名空间写法
- 验收版本：1

## 必过项

- [B1] 页面初始显示两条任务（`学习 mapState` 未完成、`学习 createNamespacedHelpers` 已完成）、已完成数量为 1、根 getters 总数为 2。
- [B2] 点击“添加任务（mapActions）”后列表新增一条未完成任务，已完成数量不变，根 getters 总数变为 3。
- [B3] 点击某条任务的“切换（mapMutations）”后该任务完成状态反转，已完成数量随之加减 1，根 getters 总数不变。
- [C1] 只在 `src/App.vue` 的 `computed`、`methods` TODO 位置补全映射：`...mapState('todos', ['todos'])`、`...mapGetters('todos', { done: 'doneCount' })`、`...mapGetters(['totalTodos'])`、`...mapMutations('todos', ['TOGGLE_TODO'])`、`...mapActions('todos', { add: 'addTodo' })`；不修改 `src/store/index.js`、`src/main.js`，不用手写方法绕过这些辅助函数，不引入额外依赖。

## 理解题

- [U1] 为什么 `mapGetters('todos', { done: 'doneCount' })` 要带 `'todos'`，而 `mapGetters(['totalTodos'])` 不用带命名空间？
  - 关键点：`todos` 模块开启了 `namespaced`，其 getter 注册在 `todos/` 命名空间下；`doneCount` 属于模块，需要带命名空间并把本地属性 `done` 重命名映射到它；`totalTodos` 定义在根 store，直接按根命名空间映射。
- [U2] 为什么 `mapMutations('todos', ['TOGGLE_TODO'])` 和 `mapActions('todos', { add: 'addTodo' })` 的写法不同？
  - 关键点：数组形式适用于组件内方法与 store 中名字相同的场景；对象形式 `{ 本地名: 'store 名' }` 用于重命名；两者都要带上模块命名空间，映射后组件里分别通过 `TOGGLE_TODO(...)` 和 `add(...)` 调用。
- [U3] 点击“添加任务”和“切换”分别走的是 mutation 还是 action，为什么这里要区分？
  - 关键点：`add` 映射的是 `addTodo` action，action 内部再 `commit('ADD_TODO', ...)`；`TOGGLE_TODO` 被直接映射为 mutation 并调用；同步修改可以直接 commit mutation，带封装流程的操作可以通过 action。

## 不检查

- 页面布局、配色、字体、按钮和列表样式。
- 练习没有要求的 `createNamespacedHelpers` 额外重构、持久化、路由或额外依赖。
