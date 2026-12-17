# mapState/mapGetters/mapMutations/mapActions 与命名空间写法

对应线上知识卡：[VUEX-2.2 mapState/mapGetters/mapMutations/mapActions 与命名空间写法](https://cordis.234.wiki/cards/16e59577-6037-43c7-be18-e7780103ab26)

## 本练习练什么

在同一个组件里分别用 mapState、mapGetters 读数据，用 mapMutations、mapActions 写数据，并正确填写 namespaced 模块名与对象重命名。

## 涉及文件

- src/main.js
- src/App.vue（TODO）
- src/store/index.js

## 怎么运行

在仓库根目录执行：

    npm install --prefix tracks/vuex
    npm run ex -- vuex map-helpers-namespace

## TODO 位置

- src/App.vue 的 computed 目前为空：补上三个映射（mapState 数组形式、mapGetters 对象形式、根 mapGetters）。
- src/App.vue 的 methods 目前为空：补上 mapMutations 与 mapActions 的命名空间映射。

## 完成标准（可观察结果）

- 页面显示两条任务和“已完成：1”，根 getters 总数为 2。
- 点击“添加任务”后列表多一条未完成任务，已完成数量不变，总数变为 3。
- 点击某条任务的“切换”后其完成状态反转，已完成数量随之加减 1，根 getters 总数不变。

## 理解题

做完后用文字回答下面的问题，不需要写进代码；验收时会检查你的回答。

- [U1] 为什么 `mapGetters('todos', { done: 'doneCount' })` 要带 `'todos'`，而 `mapGetters(['totalTodos'])` 不用带命名空间？
- [U2] 为什么 `mapMutations('todos', ['TOGGLE_TODO'])` 和 `mapActions('todos', { add: 'addTodo' })` 的写法不同？
- [U3] 点击“添加任务”和“切换”分别走的是 mutation 还是 action，为什么这里要区分？
